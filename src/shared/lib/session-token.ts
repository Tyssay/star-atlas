import { createHmac, timingSafeEqual } from "node:crypto";
import { getAuthSecret } from "@/shared/lib/env";

export const SESSION_COOKIE = "star_atlas_session";
const SESSION_DURATION_SECONDS = 8 * 60 * 60;

export interface SessionPayload {
  sub: string;
  username: string;
  displayName: string;
  role: "admin" | "user";
  exp: number;
}

function signature(encodedPayload: string) {
  return createHmac("sha256", getAuthSecret()).update(encodedPayload).digest("base64url");
}

export function createSessionToken(user: {
  id: bigint;
  username: string;
  displayName: string;
  role: string;
}) {
  const payload: SessionPayload = {
    sub: user.id.toString(),
    username: user.username,
    displayName: user.displayName,
    role: user.role === "admin" ? "admin" : "user",
    exp: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encoded}.${signature(encoded)}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const [encoded, providedSignature] = token.split(".");
  if (!encoded || !providedSignature) return null;

  const expectedSignature = signature(encoded);
  const expected = Buffer.from(expectedSignature);
  const provided = Buffer.from(providedSignature);
  if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!payload.sub || !payload.username || !payload.role || payload.exp <= Date.now() / 1000) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
