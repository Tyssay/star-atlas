import { getDashboardData } from "@/modules/dashboard";
import { handleRoute, ok } from "@/shared/lib/api";
import { requireApiUser } from "@/shared/lib/auth";

export async function GET() {
  return handleRoute(async () => {
    await requireApiUser();
    return ok(await getDashboardData());
  });
}
