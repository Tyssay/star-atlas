import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/shared/lib/db";
import { ForbiddenError, UnauthorizedError } from "@/shared/lib/errors";
import { SESSION_COOKIE, verifySessionToken } from "@/shared/lib/session-token";

export interface CurrentUser {
  id: bigint;
  username: string;
  displayName: string;
  role: "admin" | "user";
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const cookieStore = await cookies();
  const payload = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: BigInt(payload.sub) },
    select: { id: true, username: true, displayName: true, role: true, status: true }
  });
  if (!user || user.status !== "active") return null;
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role === "admin" ? "admin" : "user"
  };
});

export async function requireApiUser() {
  const user = await getCurrentUser();
  if (!user) throw new UnauthorizedError();
  return user;
}

export async function requireApiAdmin() {
  const user = await requireApiUser();
  if (user.role !== "admin") throw new ForbiddenError();
  return user;
}

export async function requirePageUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requirePageAdmin() {
  const user = await requirePageUser();
  if (user.role !== "admin") redirect("/forbidden");
  return user;
}

export function requestSourceFromHeaders(headerList: Headers) {
  const forwarded = headerList.get("x-forwarded-for")?.split(",")[0]?.trim();
  const userAgent = headerList.get("user-agent")?.slice(0, 160);
  return [forwarded, userAgent].filter(Boolean).join(" | ").slice(0, 255) || "unknown";
}

export async function currentRequestSource() {
  return requestSourceFromHeaders(await headers());
}

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return;
  const requestUrl = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const expectedHost = forwardedHost || requestUrl.host;
  if (new URL(origin).host !== expectedHost) {
    throw new ForbiddenError("请求来源校验失败");
  }
}
