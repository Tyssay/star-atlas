import {
  commitImport,
  createImportTemplate,
  readImportRows,
  validateImportRows
} from "@/modules/import-export";
import { assertSameOrigin, requireApiAdmin, requestSourceFromHeaders } from "@/shared/lib/auth";
import { handleRoute, ok } from "@/shared/lib/api";
import { ValidationError } from "@/shared/lib/errors";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

export async function GET() {
  return handleRoute(async () => {
    await requireApiAdmin();
    const buffer = createImportTemplate();
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": "attachment; filename=star-atlas-suppliers-template.xlsx",
        "Cache-Control": "no-store"
      }
    });
  });
}

export async function POST(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const form = await request.formData();
    const file = form.get("file");
    const mode = String(form.get("mode") ?? "validate");
    if (!(file instanceof File)) throw new ValidationError({ file: "请选择导入文件" });
    if (file.size > MAX_FILE_BYTES) throw new ValidationError({ file: "文件不能超过 10MB" });
    if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
      throw new ValidationError({ file: "仅支持 .xlsx、.xls 或 .csv 文件" });
    }
    const rows = readImportRows(Buffer.from(await file.arrayBuffer()));
    if (mode === "commit") {
      return ok(await commitImport(rows, user.id, requestSourceFromHeaders(request.headers)), undefined, 201);
    }
    return ok(await validateImportRows(rows));
  });
}
