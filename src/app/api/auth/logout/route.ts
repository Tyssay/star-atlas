import { NextResponse } from "next/server";
import { writeAudit } from "@/modules/audit";
import {
  assertSameOrigin,
  requestSourceFromHeaders,
  requireApiUser
} from "@/shared/lib/auth";
import { handleRoute } from "@/shared/lib/api";
import { prisma } from "@/shared/lib/db";
import { SESSION_COOKIE } from "@/shared/lib/session-token";

export async function POST(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireApiUser();
    await writeAudit(prisma, {
      actorId: user.id,
      action: "logout",
      entityType: "session",
      entityId: user.id,
      requestSource: requestSourceFromHeaders(request.headers)
    });
    const response = NextResponse.json({ success: true, data: null });
    response.cookies.set(SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0
    });
    return response;
  });
}
