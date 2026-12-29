const DEV_DATABASE_URL = "postgresql://star_atlas:star_atlas_dev@localhost:25432/star_atlas";
const DEV_AUTH_SECRET = "star-atlas-local-development-secret-change-in-production";

export function getDatabaseUrl() {
  return process.env.DATABASE_URL || DEV_DATABASE_URL;
}

export function getAuthSecret() {
  const secret = process.env.AUTH_SECRET || DEV_AUTH_SECRET;
  if (process.env.NODE_ENV === "production" && secret === DEV_AUTH_SECRET) {
    console.warn("AUTH_SECRET 未配置，生产环境必须设置至少 32 字节的随机密钥");
  }
  return secret;
}

export function getAppUrl() {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function getReferenceDate() {
  const configured = process.env.REFERENCE_DATE;
  const date = configured ? new Date(`${configured}T00:00:00.000Z`) : new Date();
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export function getStorageConfig() {
  return {
    endpoint: process.env.STORAGE_ENDPOINT || "http://localhost:19000",
    bucket: process.env.STORAGE_BUCKET || "star-atlas-files",
    accessKey: process.env.STORAGE_ACCESS_KEY || "star_atlas",
    secretKey: process.env.STORAGE_SECRET_KEY || "star_atlas_dev_secret"
  };
}
