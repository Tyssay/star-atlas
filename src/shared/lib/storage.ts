import { createHash, createHmac } from "node:crypto";
import { getStorageConfig } from "@/shared/lib/env";
import { AppError } from "@/shared/lib/errors";

const REGION = "us-east-1";
const SERVICE = "s3";

function hash(value: string | Buffer) {
  return createHash("sha256").update(value).digest("hex");
}

function hmac(key: string | Buffer, value: string) {
  return createHmac("sha256", key).update(value).digest();
}

function encodeSegment(value: string) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) =>
    `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function canonicalPath(path: string) {
  return path
    .split("/")
    .map((segment) => encodeSegment(decodeURIComponent(segment)))
    .join("/");
}

function signingKey(secret: string, date: string) {
  const dateKey = hmac(`AWS4${secret}`, date);
  const regionKey = hmac(dateKey, REGION);
  const serviceKey = hmac(regionKey, SERVICE);
  return hmac(serviceKey, "aws4_request");
}

function signedQuery(method: string, path: string, expiresSeconds: number) {
  const config = getStorageConfig();
  const endpoint = new URL(config.endpoint);
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const date = amzDate.slice(0, 8);
  const scope = `${date}/${REGION}/${SERVICE}/aws4_request`;
  const uri = canonicalPath(path);
  const query = new URLSearchParams({
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${config.accessKey}/${scope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expiresSeconds),
    "X-Amz-SignedHeaders": "host"
  });
  const canonicalQuery = [...query.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${encodeSegment(key)}=${encodeSegment(value)}`)
    .join("&");
  const canonicalRequest = [
    method,
    uri,
    canonicalQuery,
    `host:${endpoint.host}\n`,
    "host",
    "UNSIGNED-PAYLOAD"
  ].join("\n");
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    hash(canonicalRequest)
  ].join("\n");
  const signature = createHmac("sha256", signingKey(config.secretKey, date))
    .update(stringToSign)
    .digest("hex");
  return `${config.endpoint.replace(/\/$/, "")}${uri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

export function createUploadUrl(storageKey: string, expiresSeconds = 600) {
  const config = getStorageConfig();
  return signedQuery("PUT", `/${config.bucket}/${storageKey}`, expiresSeconds);
}

export function createDownloadUrl(storageKey: string, expiresSeconds = 300) {
  const config = getStorageConfig();
  return signedQuery("GET", `/${config.bucket}/${storageKey}`, expiresSeconds);
}

export async function ensureStorageBucket() {
  const config = getStorageConfig();
  const response = await fetch(signedQuery("PUT", `/${config.bucket}`, 60), { method: "PUT" });
  if (!response.ok && response.status !== 409) {
    throw new AppError("STORAGE_UNAVAILABLE", "对象存储暂时不可用", 502);
  }
}

export async function deleteStoredObject(storageKey: string) {
  const config = getStorageConfig();
  const response = await fetch(signedQuery("DELETE", `/${config.bucket}/${storageKey}`, 60), {
    method: "DELETE"
  });
  if (!response.ok && response.status !== 404) {
    throw new AppError("STORAGE_UNAVAILABLE", "删除附件失败，请稍后重试", 502);
  }
}
