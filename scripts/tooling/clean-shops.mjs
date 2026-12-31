import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import * as XLSX from "xlsx";

const CREDIT_CODE_CHARSET = "0123456789ABCDEFGHJKLMNPQRTUWXY";
const CREDIT_CODE_WEIGHTS = [1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28];
const ORGANIZATION_SUFFIX_PATTERN =
  /(公司|厂|店|中心|经营部|工作室|合作社|商行|超市|门市|部|院|所|站|馆|城|园|农场|基地|集团|企业|合伙|户)$/;

function parseArguments(argv) {
  const args = new Map();
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (!argument.startsWith("--")) continue;
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) {
      args.set(argument.slice(2), "true");
      continue;
    }
    args.set(argument.slice(2), next);
    index += 1;
  }
  return args;
}

function cleanText(value) {
  if (value === null || value === undefined) return null;
  const cleaned = String(value)
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\u3000/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || null;
}

function cleanMultiline(value) {
  if (value === null || value === undefined) return null;
  const cleaned = String(value)
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\u3000/g, " ").replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return cleaned || null;
}

function cleanDeep(value) {
  if (Array.isArray(value)) return value.map(cleanDeep);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, cleanDeep(item)])
    );
  }
  if (typeof value === "string") return cleanMultiline(value);
  return value;
}

function normalizeNameKey(value) {
  if (!value) return null;
  const normalized = value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s()（）[\]【】{}<>《》,，.。、;；:：'"“”‘’·_\-/\\]/g, "");
  return normalized || null;
}

function normalizePhonePart(value) {
  let digits = String(value)
    .trim()
    .replace(/^tel:/i, "")
    .replace(/[^\d+]/g, "");
  if (digits.startsWith("+86")) digits = digits.slice(3);
  else if (digits.startsWith("0086")) digits = digits.slice(4);
  else if (digits.startsWith("86") && digits.length === 13) digits = digits.slice(2);
  if (/^1[3-9]\d{9}$/.test(digits) || /^0\d{9,11}$/.test(digits)) {
    return { value: digits, valid: true };
  }
  return { value: digits || null, valid: false };
}

function normalizePhones(value) {
  const raw = cleanText(value);
  if (!raw) return { value: null, valid: true, invalidParts: [] };
  const parts = raw
    .split(/[、,，;；/\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const validParts = [];
  const invalidParts = [];
  for (const part of parts) {
    const normalized = normalizePhonePart(part);
    if (normalized.valid) validParts.push(normalized.value);
    else invalidParts.push(part);
  }
  return {
    value: validParts.length > 0 ? [...new Set(validParts)].join(" / ") : null,
    valid: invalidParts.length === 0 && validParts.length > 0,
    invalidParts
  };
}

function validateCreditCode(value) {
  const raw = cleanText(value);
  const normalized = raw ? raw.replace(/[\s-]/g, "").toUpperCase() : null;
  if (!normalized) {
    return { raw, normalized: null, valid: false, status: "missing" };
  }
  if (!new RegExp(`^[${CREDIT_CODE_CHARSET}]{18}$`).test(normalized)) {
    return { raw, normalized, valid: false, status: "invalid_format" };
  }
  const weightedSum = [...normalized.slice(0, 17)].reduce((sum, character, index) => {
    return sum + CREDIT_CODE_CHARSET.indexOf(character) * CREDIT_CODE_WEIGHTS[index];
  }, 0);
  const expected = CREDIT_CODE_CHARSET[(31 - (weightedSum % 31)) % 31];
  if (normalized[17] !== expected) {
    return { raw, normalized, valid: false, status: "invalid_checksum" };
  }
  return { raw, normalized, valid: true, status: "valid" };
}

function administrativeVariants(value) {
  if (!value) return [];
  const full = cleanText(value);
  if (!full) return [];
  const short = full.replace(
    /(壮族自治区|回族自治区|维吾尔自治区|自治区|特别行政区|省|市|地区|自治州|盟|区|县|旗)$/,
    ""
  );
  return [...new Set([full, short])].filter((item) => item.length >= 2).sort((a, b) => b.length - a.length);
}

function stripAdministrativePrefix(address, province, city, district) {
  let detail = address;
  for (const part of [province, city, district]) {
    const matched = administrativeVariants(part).find((variant) => detail.startsWith(variant));
    if (!matched) continue;
    const remaining = detail.slice(matched.length).replace(/^[\s,，、-]+/, "");
    if (remaining) detail = remaining;
  }
  return detail || address;
}

function parseEmployeeCount(value) {
  const raw = cleanText(value);
  if (!raw) return { raw: null, display: null, min: null, max: null, valid: true };
  const compact = raw.replace(/[,，\s]/g, "");
  const range = compact.match(/^(\d+)(?:人)?[-~—至](\d+)(?:人)?$/);
  if (range) {
    const min = Number(range[1]);
    const max = Number(range[2]);
    if (Number.isInteger(min) && Number.isInteger(max) && min <= max) {
      return {
        raw,
        display: min === max ? `${min}人` : `${min}-${max}人`,
        min,
        max,
        valid: true
      };
    }
    return { raw, display: null, min: null, max: null, valid: false };
  }
  const single = compact.match(/^(\d+)(?:人)?$/);
  if (single) {
    const count = Number(single[1]);
    if (Number.isInteger(count)) {
      return { raw, display: `${count}人`, min: count, max: count, valid: true };
    }
  }
  return { raw, display: null, min: null, max: null, valid: false };
}

function normalizeUrl(value) {
  const raw = cleanText(value);
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function addIssue(issues, severity, code, field, message, rawValue = null) {
  issues.push({
    severity,
    code,
    field,
    message,
    rawValue: rawValue === null || rawValue === undefined ? null : String(rawValue).slice(0, 500)
  });
}

function cleanShop(row) {
  const issues = [];
  const name = cleanText(row.name);
  const nameKey = normalizeNameKey(name);
  const creditCode = validateCreditCode(row.social_code);
  const phone = normalizePhones(row.phone);
  const province = cleanText(row.province);
  const city = cleanText(row.city);
  const district = cleanText(row.district);
  const addressRaw = cleanText(row.address);
  const addressFull = addressRaw ? stripAdministrativePrefix(addressRaw, province, city, district) : null;
  const address = addressFull && addressFull.length <= 300 ? addressFull : null;
  const businessScope = cleanMultiline(row.business_scope);
  const establishedYearValue = row.established_year === null || row.established_year === undefined || row.established_year === ""
    ? null
    : Number(row.established_year);
  const maximumReasonableYear = new Date().getFullYear() + 1;
  const establishedYear = Number.isInteger(establishedYearValue) && establishedYearValue >= 1800 && establishedYearValue <= maximumReasonableYear
    ? establishedYearValue
    : null;
  const employeeCount = parseEmployeeCount(row.employee_count);
  const primaryCategory = cleanText(row.shop_categories?.name);
  const categoryTags = Array.isArray(row.category_tags)
    ? [...new Set(row.category_tags.map(cleanText).filter(Boolean))]
    : cleanText(row.category_tags)
      ? [cleanText(row.category_tags)]
      : [];
  const clusterName = cleanText(row.cluster_name);
  const intro = cleanMultiline(row.intro);
  const logoUrl = normalizeUrl(row.logo_url);

  if (!name) addIssue(issues, "error", "MISSING_NAME", "name", "缺少企业或商户名称");
  else if (name.length < 2 || !ORGANIZATION_SUFFIX_PATTERN.test(name)) {
    addIssue(issues, "warning", "NAME_MAY_BE_INCOMPLETE", "name", "名称较短或未包含常见组织形式后缀，请确认是否为完整名称", name);
  }

  if (creditCode.status === "missing") {
    addIssue(issues, "warning", "MISSING_CREDIT_CODE", "credit_code", "缺少统一社会信用代码", row.social_code);
  } else if (creditCode.status === "invalid_format") {
    addIssue(issues, "error", "INVALID_CREDIT_CODE_FORMAT", "credit_code", "统一社会信用代码不是 18 位标准格式", creditCode.raw);
  } else if (creditCode.status === "invalid_checksum") {
    addIssue(issues, "error", "INVALID_CREDIT_CODE_CHECKSUM", "credit_code", "统一社会信用代码校验码不通过", creditCode.raw);
  }

  if (!phone.value && !phone.valid) {
    addIssue(issues, "error", "INVALID_PHONE", "phone", "电话格式无法识别", row.phone);
  } else if (!phone.valid) {
    addIssue(issues, "warning", "INVALID_PHONE", "phone", `部分电话格式无法识别：${phone.invalidParts.join("、")}`, row.phone);
  }
  if (phone.value && phone.value.length > 30) {
    addIssue(issues, "warning", "PHONE_TOO_LONG", "phone", "标准化后的电话超过系统字段长度 30 个字符", phone.value);
  }

  if (!province && !city && !address) {
    addIssue(issues, "warning", "MISSING_ADDRESS", "address", "缺少可用地址");
  } else if (!address) {
    addIssue(issues, "warning", "ADDRESS_MISSING_DETAIL", "address", "缺少可用的详细地址");
  }
  if (addressRaw && addressRaw.length > 300) {
    addIssue(
      issues,
      "warning",
      "ADDRESS_TOO_LONG",
      "address",
      "原始地址超过系统详细地址 300 字限制，已保留原始值并清空可用地址，请人工拆分",
      `${addressRaw.slice(0, 180)}...（共 ${addressRaw.length} 字）`
    );
  }
  if (!primaryCategory) {
    addIssue(issues, "warning", "MISSING_CATEGORY", "primary_category", "缺少主营分类", row.category_id);
  }
  if (row.employee_count !== null && row.employee_count !== undefined && row.employee_count !== "" && !employeeCount.valid) {
    addIssue(issues, "warning", "INVALID_EMPLOYEE_COUNT", "employee_count", "员工人数格式无法识别", row.employee_count);
  }
  if (row.established_year !== null && row.established_year !== undefined && row.established_year !== "" && establishedYear === null) {
    addIssue(issues, "warning", "INVALID_ESTABLISHED_YEAR", "established_year", "成立年份不合法", row.established_year);
  }
  if (row.logo_url && !logoUrl) {
    addIssue(issues, "warning", "INVALID_LOGO_URL", "logo_url", "Logo 地址不是有效的 HTTP/HTTPS 地址", row.logo_url);
  }

  if (!businessScope) addIssue(issues, "info", "MISSING_BUSINESS_SCOPE", "business_scope", "缺少经营范围");
  if (establishedYear === null) addIssue(issues, "info", "MISSING_ESTABLISHED_YEAR", "established_year", "缺少成立年份");
  if (!employeeCount.display) addIssue(issues, "info", "MISSING_EMPLOYEE_COUNT", "employee_count", "缺少员工人数");
  if (!intro) addIssue(issues, "info", "MISSING_INTRO", "intro", "缺少企业简介");

  const completenessParts = [
    [15, Boolean(name)],
    [20, creditCode.valid],
    [10, Boolean(phone.value)],
    [5, Boolean(province && city)],
    [10, Boolean(address)],
    [15, Boolean(primaryCategory)],
    [5, Boolean(cleanText(row.legal_person))],
    [5, Boolean(businessScope)],
    [5, establishedYear !== null],
    [5, Boolean(employeeCount.display)],
    [5, Boolean(intro)]
  ];
  const completenessPercent = completenessParts.reduce(
    (total, [weight, present]) => total + (present ? weight : 0),
    0
  );

  return {
    sourceId: cleanText(row.id),
    name,
    nameKey,
    creditCode: creditCode.valid ? creditCode.normalized : null,
    creditCodeRaw: creditCode.raw,
    creditCodeNormalized: creditCode.normalized,
    creditCodeStatus: creditCode.status,
    legalRepresentative: cleanText(row.legal_person),
    phone: phone.value,
    phoneRaw: cleanText(row.phone),
    province,
    city,
    district,
    address,
    addressRaw,
    businessScope,
    establishedYear,
    employeeCount,
    primaryCategory,
    categoryTags,
    clusterName,
    intro,
    logoUrl,
    banners: cleanDeep(Array.isArray(row.banners) ? row.banners : []),
    honorItems: cleanDeep(Array.isArray(row.honor_items) ? row.honor_items : []),
    sceneItems: cleanDeep(Array.isArray(row.scene_items) ? row.scene_items : []),
    sourceStatus: cleanText(row.status),
    sourcePaymentStatus: cleanText(row.payment_status),
    sourceCreatedAt: cleanText(row.created_at),
    sourceUpdatedAt: cleanText(row.updated_at),
    completenessPercent,
    reviewStatus: "ready",
    issues,
    duplicateSignals: [],
    raw: row
  };
}

function addDuplicateSignal(records, groupId, type, value, message) {
  if (!value) return;
  const matches = records.filter((record) => {
    if (type === "credit_code") return record.creditCodeNormalized === value;
    if (type === "phone") return record.phone === value;
    if (type === "name") return record.nameKey === value;
    return false;
  });
  if (matches.length < 2) return;
  for (const record of matches) {
    record.duplicateSignals.push({ groupId, type, value, count: matches.length });
    addIssue(record.issues, "warning", `DUPLICATE_${type.toUpperCase()}`, type, message, value);
  }
}

function collectDuplicateGroups(records) {
  const groups = [];
  const groupDefinitions = [
    {
      type: "credit_code",
      getValue: (record) => record.creditCodeNormalized && record.creditCodeNormalized.length >= 12
        ? record.creditCodeNormalized
        : null,
      message: "信用代码与其他记录重复，请确认是否同一主体"
    },
    {
      type: "phone",
      getValue: (record) => record.phone,
      message: "电话与其他记录重复，请确认是否同一主体或同一联系方式"
    },
    {
      type: "name",
      getValue: (record) => record.nameKey,
      message: "名称与其他记录重复，请确认是否重复录入"
    }
  ];

  for (const definition of groupDefinitions) {
    const values = new Map();
    for (const record of records) {
      const value = definition.getValue(record);
      if (!value) continue;
      const current = values.get(value) ?? [];
      current.push(record);
      values.set(value, current);
    }
    for (const [value, matches] of values.entries()) {
      if (matches.length < 2) continue;
      const groupId = `${definition.type}:${value}`;
      addDuplicateSignal(records, groupId, definition.type, value, definition.message);
      groups.push({
        groupId,
        type: definition.type,
        value,
        count: matches.length,
        sourceIds: matches.map((record) => record.sourceId),
        names: matches.map((record) => record.name).filter(Boolean),
        creditCodes: matches.map((record) => record.creditCode || record.creditCodeRaw).filter(Boolean),
        phones: matches.map((record) => record.phone || record.phoneRaw).filter(Boolean),
        suggestion: "保留全部记录，人工核对后再决定是否合并"
      });
    }
  }
  return groups;
}

function finalizeReviewStatus(record) {
  if (record.issues.some((issue) => issue.severity === "error")) {
    record.reviewStatus = "needs_fix";
  } else if (record.issues.some((issue) => issue.severity === "warning")) {
    record.reviewStatus = "needs_review";
  } else {
    record.reviewStatus = "ready";
  }
}

function issueText(issues) {
  return issues.map((issue) => `${issue.code}: ${issue.message}`).join("\n");
}

function duplicateText(signals) {
  return signals.map((signal) => `${signal.type}:${signal.value}（${signal.count}条）`).join("\n");
}

function createReviewRows(records) {
  return records.map((record) => ({
    "源记录ID": record.sourceId,
    "清洗后名称": record.name,
    "信用代码（校验通过）": record.creditCode,
    "信用代码原始值": record.creditCodeRaw,
    "信用代码状态": record.creditCodeStatus,
    "法定代表人": record.legalRepresentative,
    "清洗后电话": record.phone,
    "电话原始值": record.phoneRaw,
    "省": record.province,
    "市": record.city,
    "区县": record.district,
    "详细地址": record.address,
    "地址原始值": record.addressRaw,
    "经营范围": record.businessScope,
    "成立年份": record.establishedYear,
    "员工人数": record.employeeCount.display,
    "员工人数原始值": record.employeeCount.raw,
    "主营分类": record.primaryCategory,
    "分类标签": record.categoryTags.join(" / "),
    "集群": record.clusterName,
    "企业简介": record.intro,
    "Logo": record.logoUrl,
    "轮播图数量": record.banners.length,
    "荣誉数量": record.honorItems.length,
    "场景数量": record.sceneItems.length,
    "完整度": record.completenessPercent,
    "审核状态": record.reviewStatus,
    "问题": issueText(record.issues),
    "重复信号": duplicateText(record.duplicateSignals)
  }));
}

function createIssueRows(records) {
  return records.flatMap((record) =>
    record.issues.map((issue) => ({
      "源记录ID": record.sourceId,
      "名称": record.name,
      "严重程度": issue.severity,
      "问题代码": issue.code,
      "字段": issue.field,
      "问题说明": issue.message,
      "原值": issue.rawValue,
      "建议处理": issue.severity === "error"
        ? "修正或人工确认后再使用"
        : issue.severity === "warning"
          ? "进入人工复核"
          : "可按需要补充"
    }))
  );
}

function createDuplicateRows(groups) {
  return groups.map((group) => ({
    "分组ID": group.groupId,
    "重复类型": group.type,
    "重复值": group.value,
    "记录数": group.count,
    "源记录ID": group.sourceIds.join(" / "),
    "名称": group.names.join(" / "),
    "信用代码": group.creditCodes.join(" / "),
    "电话": group.phones.join(" / "),
    "建议": group.suggestion
  }));
}

function createSummaryRows(summary) {
  return [
    ["指标", "数值"],
    ["总记录数", summary.totalRecords],
    ["无错误和警告", summary.reviewStatusCounts.ready],
    ["需要复核", summary.reviewStatusCounts.needs_review],
    ["需要修正", summary.reviewStatusCounts.needs_fix],
    ["缺少名称", summary.quality.missingName],
    ["缺少信用代码", summary.quality.missingCreditCode],
    ["信用代码格式和校验通过", summary.quality.validCreditCode],
    ["信用代码无效", summary.quality.invalidCreditCode],
    ["电话全部有效", summary.quality.validPhone],
    ["缺少主营分类", summary.quality.missingCategory],
    ["地址超长", summary.quality.addressTooLong],
    ["员工人数可解析", summary.quality.parsedEmployeeCount],
    ["重复分组数", summary.duplicateGroups.total],
    ["信用代码重复组", summary.duplicateGroups.creditCode],
    ["电话重复组", summary.duplicateGroups.phone],
    ["名称重复组", summary.duplicateGroups.name],
    ...Object.entries(summary.issueCounts).map(([code, count]) => [`问题 ${code}`, count])
  ];
}

function createFieldRows() {
  return [
    { "字段": "信用代码（校验通过）", "说明": "仅保留通过 18 位格式和校验码验证的统一社会信用代码；无效值保留在原始值字段" },
    { "字段": "信用代码原始值", "说明": "来源数据中的原始信用代码，便于追溯" },
    { "字段": "清洗后电话", "说明": "去除空格、分隔符和 +86 前缀后的有效号码；多个号码以 / 分隔" },
    { "字段": "详细地址", "说明": "去除省、市、区县重复前缀后的地址；超过 300 字时不写入可用地址，保留原始值供人工拆分" },
    { "字段": "员工人数", "说明": "把 100-200、50人、392人 等格式转换为统一区间和人数" },
    { "字段": "主营分类", "说明": "来自来源数据的 shop_categories.name，不做猜测或自动映射" },
    { "字段": "完整度", "说明": "按名称、信用代码、电话、地址、分类等核心字段加权计算，仅供排序参考" },
    { "字段": "审核状态", "说明": "ready 表示无错误和警告；needs_review 表示需要复核；needs_fix 表示存在错误" },
    { "字段": "重复信号", "说明": "仅提示疑似重复，不删除或合并任何记录" }
  ];
}

function formatWorksheet(sheet, widths) {
  if (!sheet["!ref"]) return;
  sheet["!cols"] = widths.map((width) => ({ wch: width }));
  sheet["!autofilter"] = { ref: sheet["!ref"] };
}

async function main() {
  const args = parseArguments(process.argv.slice(2));
  const inputPath = args.get("input");
  if (!inputPath) {
    console.error("用法：node scripts/tooling/clean-shops.mjs --input <shops.json> [--output-dir <目录>]");
    process.exitCode = 1;
    return;
  }
  const resolvedInputPath = path.resolve(inputPath);
  const inputBaseName = path.basename(resolvedInputPath, path.extname(resolvedInputPath));
  const outputDirectory = path.resolve(
    args.get("output-dir") ?? path.join(path.dirname(resolvedInputPath), `${inputBaseName}-cleaned`)
  );

  const sourceBuffer = await readFile(resolvedInputPath);
  const sourceSha256 = createHash("sha256").update(sourceBuffer).digest("hex");
  const sourceRows = JSON.parse(sourceBuffer.toString("utf8"));
  if (!Array.isArray(sourceRows)) {
    throw new Error("输入 JSON 的根节点必须是数组");
  }

  const records = sourceRows.map(cleanShop);
  const duplicateGroups = collectDuplicateGroups(records);
  for (const record of records) finalizeReviewStatus(record);

  const reviewStatusCounts = {
    ready: records.filter((record) => record.reviewStatus === "ready").length,
    needs_review: records.filter((record) => record.reviewStatus === "needs_review").length,
    needs_fix: records.filter((record) => record.reviewStatus === "needs_fix").length
  };
  const issueCounts = {};
  for (const record of records) {
    for (const issue of record.issues) {
      issueCounts[issue.code] = (issueCounts[issue.code] ?? 0) + 1;
    }
  }
  const summary = {
    generatedAt: new Date().toISOString(),
    source: {
      path: resolvedInputPath,
      sha256: sourceSha256,
      recordCount: sourceRows.length
    },
    totalRecords: records.length,
    reviewStatusCounts,
    quality: {
      missingName: records.filter((record) => !record.name).length,
      missingCreditCode: records.filter((record) => record.creditCodeStatus === "missing").length,
      validCreditCode: records.filter((record) => record.creditCodeStatus === "valid").length,
      invalidCreditCode: records.filter((record) => ["invalid_format", "invalid_checksum"].includes(record.creditCodeStatus)).length,
      validPhone: records.filter((record) => Boolean(record.phone)).length,
      missingCategory: records.filter((record) => !record.primaryCategory).length,
      addressTooLong: records.filter((record) => record.addressRaw && record.addressRaw.length > 300).length,
      parsedEmployeeCount: records.filter((record) => Boolean(record.employeeCount.display)).length
    },
    duplicateGroups: {
      total: duplicateGroups.length,
      creditCode: duplicateGroups.filter((group) => group.type === "credit_code").length,
      phone: duplicateGroups.filter((group) => group.type === "phone").length,
      name: duplicateGroups.filter((group) => group.type === "name").length
    },
    issueCounts
  };

  await mkdir(outputDirectory, { recursive: true });
  const cleanedJsonPath = path.join(outputDirectory, `${inputBaseName}.cleaned.json`);
  const reportJsonPath = path.join(outputDirectory, `${inputBaseName}.cleaning-report.json`);
  const reviewWorkbookPath = path.join(outputDirectory, `${inputBaseName}.review.xlsx`);
  await writeFile(cleanedJsonPath, JSON.stringify(records, null, 2), "utf8");
  await writeFile(reportJsonPath, JSON.stringify(summary, null, 2), "utf8");

  const workbook = XLSX.utils.book_new();
  const reviewSheet = XLSX.utils.json_to_sheet(createReviewRows(records));
  formatWorksheet(reviewSheet, [38, 32, 22, 24, 20, 14, 18, 16, 12, 12, 12, 36, 40, 40, 10, 16, 14, 24, 40, 16, 50, 50, 10, 10, 10, 10, 14, 60, 50]);
  XLSX.utils.book_append_sheet(workbook, reviewSheet, "清洗结果");

  const issueSheet = XLSX.utils.json_to_sheet(createIssueRows(records));
  formatWorksheet(issueSheet, [38, 32, 12, 30, 18, 60, 50, 28]);
  XLSX.utils.book_append_sheet(workbook, issueSheet, "问题明细");

  const duplicateSheet = XLSX.utils.json_to_sheet(createDuplicateRows(duplicateGroups));
  formatWorksheet(duplicateSheet, [46, 16, 36, 10, 80, 80, 60, 60, 36]);
  XLSX.utils.book_append_sheet(workbook, duplicateSheet, "重复线索");

  const summarySheet = XLSX.utils.aoa_to_sheet(createSummaryRows(summary));
  formatWorksheet(summarySheet, [38, 24]);
  XLSX.utils.book_append_sheet(workbook, summarySheet, "统计摘要");

  const fieldSheet = XLSX.utils.json_to_sheet(createFieldRows());
  formatWorksheet(fieldSheet, [30, 100]);
  XLSX.utils.book_append_sheet(workbook, fieldSheet, "字段说明");

  XLSX.writeFile(workbook, reviewWorkbookPath);

  console.log(JSON.stringify({
    input: resolvedInputPath,
    outputDirectory,
    files: {
      cleanedJson: cleanedJsonPath,
      reportJson: reportJsonPath,
      reviewWorkbook: reviewWorkbookPath
    },
    summary
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
