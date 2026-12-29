import { describe, expect, it } from "vitest";
import { createSessionToken, verifySessionToken } from "@/shared/lib/session-token";

describe("session token", () => {
  const user = { id: 7n, username: "admin", displayName: "管理员", role: "admin" };

  it("签发后可校验并还原载荷", () => {
    const token = createSessionToken(user);
    const payload = verifySessionToken(token);
    expect(payload).not.toBeNull();
    expect(payload?.sub).toBe("7");
    expect(payload?.username).toBe("admin");
    expect(payload?.role).toBe("admin");
  });

  it("篡改载荷后校验失败", () => {
    const token = createSessionToken(user);
    const [encoded, signature] = token.split(".");
    const tampered = Buffer.from(
      JSON.stringify({ ...JSON.parse(Buffer.from(encoded, "base64url").toString()), role: "admin", sub: "1" })
    ).toString("base64url");
    expect(verifySessionToken(`${tampered}.${signature}`)).toBeNull();
  });

  it("空值与格式错误返回 null", () => {
    expect(verifySessionToken(undefined)).toBeNull();
    expect(verifySessionToken("not-a-token")).toBeNull();
    expect(verifySessionToken("a.b.c")).toBeNull();
  });
});
