# 供应商外部资料整理结果

本目录保存 `shops.json` 原始资料、清洗结果、审核报告、导入候选集和实际导入结果。原始文件保持不变，清洗过程不删除、不合并任何记录。

## 目录说明

| 路径 | 内容 |
|---|---|
| `source/shops.json` | 原始资料，共 759 条 |
| `cleaned/shops.cleaned.json` | 清洗后的完整记录，包含原始值、标准化值、完整度、审核状态、问题明细和重复信号 |
| `cleaned/shops.cleaning-report.json` | 清洗统计摘要 |
| `reports/shops.review.xlsx` | 人工审核工作簿，包含清洗结果、问题明细、重复线索、统计摘要和字段说明 |
| `import/shops-ready-362.json` | 无错误、无警告的 362 条记录，已全部导入 |
| `import/shops-complete-17.json` | 无错误、无警告且所有目标字段齐全的 17 条记录 |
| `import/import-result-strict-complete-17.json` | 首批严格完整 17 条记录的导入结果 |
| `import/import-result.json` | 后续补录全部无错误无警告记录的结果，记录本次新增 345 条、跳过已有 17 条 |

## 清洗口径

- 全部 759 条记录均保留，只做文本、电话、信用代码、地址、员工人数等标准化和问题标记。
- `ready`：无错误、无警告，共 362 条。
- `needs_review`：无错误但存在警告，共 365 条。
- `needs_fix`：存在错误，共 32 条。
- 疑似重复仅标记为重复线索，不自动删除或合并。
- 统一社会信用代码只有同时通过 18 位格式和校验码验证才作为有效信用代码使用。

## 入库口径

数据库当前已导入全部 362 条无错误、无警告记录：

- 首批导入审核状态为 `ready` 且没有任何提示问题的严格完整记录 17 条。
- 后续补录其余无错误、无警告记录 345 条，已有 17 条按统一社会信用代码自动跳过。
- 缺失的可选字段保持为空，不做猜测或补造。当前资料中主要缺少经营范围、成立年份、员工人数、企业简介，少量记录缺少区县或法定代表人。
- 仍有错误或警告的 `needs_review` 365 条和 `needs_fix` 32 条没有导入。

导入时沿用现有供应商档案模型：

- 生成供应商编号 `SHOP-000001` 至 `SHOP-000017`。
- 合作状态设为 `inactive`，原因记录为“外部资料导入，合作状态待确认”。
- 来源记录为 `shops.json`，备注保留来源记录 ID、成立年份、员工人数、企业简介及待核验说明。
- 每个供应商创建一条主营分类关系、一条默认地址和一条主要联系人。
- 电话保存为公开联系电话，不猜测具体联系人姓名。
- 不创建资质、评级和附件，不把未核验信息视为已确认事实。

数据库当前共有 362 家供应商、182 个分类、362 条主营分类关系、362 条地址、362 条联系人和 2 条导入审计日志。供应商编号为 `SHOP-000001` 至 `SHOP-000362`。

## 复现命令

在仓库根目录执行：

```powershell
node scripts/tooling/clean-shops.mjs --input scripts/data/shops/source/shops.json --output-dir scripts/data/shops/cleaned
node --env-file-if-exists=infra/.env scripts/tooling/import-shops-ready.mjs --input scripts/data/shops/cleaned/shops.cleaned.json --scope ready --output scripts/data/shops/import/import-result.json
```

导入脚本按统一社会信用代码跳过已存在的供应商，并在单个数据库事务中写入。再次执行不会重复创建同一信用代码的供应商。
