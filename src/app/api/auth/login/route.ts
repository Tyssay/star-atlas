import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { writeAudit } from "@/modules/audit";
import { assertSameOrigin, requestSourceFromHeaders } from "@/shared/lib/auth";
import { AppError, UnauthorizedError } from "@/shared/lib/errors";
import { getAppUrl } from "@/shared/lib/env";
import { prisma } from "@/shared/lib/db";
import { handleRoute, readJson } from "@/shared/lib/api";
import { parseInput } from "@/shared/lib/validation";
import { createSessionToken, SESSION_COOKIE } from "@/shared/lib/session-token";
import {
  checkLoginLimit,
  clearLoginFailures,
  recordLoginFailure
} from "@/modules/auth/server/rate-limit";

const loginSchema = z.object({
  username: z.string().trim().min(1, "请输入用户名").max(50),
  password: z.string().min(1, "请输入密码").max(200)
});

export async function POST(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const input = parseInput(loginSchema, await readJson(request));
    const source = requestSourceFromHeaders(request.headers);
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const limitKey = `${ip}:${input.username.toLowerCase()}`;
    const limit = checkLoginLimit(limitKey);

    if (limit.blocked) {
      throw new AppError(
        "TOO_MANY_ATTEMPTS",
        `登录尝试过多，请在 ${limit.retryAfterSeconds} 秒后重试`,
        429
      );
    }

    const user = await prisma.user.findUnique({ where: { username: input.username } });
    const passwordMatches = user ? await bcrypt.compare(input.password, user.passwordHash) : false;

    if (!user || !passwordMatches) {
      recordLoginFailure(limitKey);
      await writeAudit(prisma, {
        action: "login_failed",
        entityType: "session",
        changes: { username: input.username, reason: "invalid_credentials" },
        requestSource: source
      });
      throw new UnauthorizedError();
    }

    if (user.status !== "active") {
      await writeAudit(prisma, {
        actorId: user.id,
        action: "login_denied",
        entityType: "user",
        entityId: user.id,
        changes: { reason: "disabled" },
        requestSource: source
      });
      throw new AppError("ACCOUNT_DISABLED", "账号已被禁用，请联系管理员", 403);
    }

    clearLoginFailures(limitKey);
    await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } }),
      prisma.auditLog.create({
        data: {
          actorId: user.id,
          action: "login_success",
          entityType: "session",
          entityId: user.id,
          changes: { username: user.username },
          requestSource: source
        }
      })
    ]);

    const response = NextResponse.json({
      success: true,
      data: {
        id: user.id.toString(),
        username: user.username,
        displayName: user.displayName,
        role: user.role
      }
    });
    response.cookies.set(SESSION_COOKIE, createSessionToken(user), {
      httpOnly: true,
      secure: getAppUrl().startsWith("https://"),
      sameSite: "lax",
      path: "/",
      maxAge: 8 * 60 * 60
    });
    return response;
  });
}
