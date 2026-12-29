import { buildSupplierExport } from "@/modules/import-export";
import { supplierQuerySchema } from "@/modules/supplier";
import { assertSameOrigin, requireApiAdmin, requestSourceFromHeaders } from "@/shared/lib/auth";
import { handleRoute } from "@/shared/lib/api";
import { parseInput } from "@/shared/lib/validation";

export async function GET(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiAdmin();
    const query = parseInput(supplierQuerySchema, Object.fromEntries(new URL(request.url).searchParams));
    const result = await buildSupplierExport(
      { ...query, page: 1, pageSize: 100 },
      user.id,
      requestSourceFromHeaders(request.headers)
    );
    return new Response(new Uint8Array(result.buffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename=star-atlas-suppliers-${result.count}.xlsx`,
        "Cache-Control": "no-store"
      }
    });
  });
}
