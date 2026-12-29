import { handleRoute, ok } from "@/shared/lib/api";
import { requireApiUser } from "@/shared/lib/auth";

export async function GET() {
  return handleRoute(async () => {
    const user = await requireApiUser();
    return ok({
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role
    });
  });
}
