import { randomUUID } from "node:crypto";
import { writeAudit } from "@/modules/audit";
import { prisma } from "@/shared/lib/db";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import {
  createDownloadUrl,
  createUploadUrl,
  deleteStoredObject,
  ensureStorageBucket
} from "@/shared/lib/storage";

const ALLOWED_EXTENSIONS = new Map([
  ["pdf", "application/pdf"],
  ["png", "image/png"],
  ["jpg", "image/jpeg"],
  ["jpeg", "image/jpeg"],
  ["webp", "image/webp"],
  ["doc", "application/msword"],
  ["docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  ["xls", "application/vnd.ms-excel"],
  ["xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  ["txt", "text/plain"]
]);

function extensionOf(filename: string) {
  return filename.split(".").pop()?.toLowerCase() ?? "";
}

function validateFile(filename: string, mimeType: string) {
  const extension = extensionOf(filename);
  const expectedMime = ALLOWED_EXTENSIONS.get(extension);
  if (!expectedMime) {
    throw new ValidationError({ filename: "不支持该文件类型，禁止上传可执行文件" });
  }
  if (mimeType && mimeType !== expectedMime && !mimeType.startsWith("text/")) {
    throw new ValidationError({ mimeType: "文件 MIME 类型与扩展名不匹配" });
  }
  return extension;
}

export async function requestUploadUrl(input: {
  supplierId: number;
  qualificationId?: number | null;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  fileType: string;
}) {
  const supplier = await prisma.supplier.findFirst({
    where: { id: BigInt(input.supplierId), deletedAt: null },
    select: { id: true }
  });
  if (!supplier) throw new NotFoundError("供应商不存在");
  if (input.qualificationId) {
    const qualification = await prisma.supplierQualification.findFirst({
      where: { id: BigInt(input.qualificationId), supplierId: supplier.id },
      select: { id: true }
    });
    if (!qualification) throw new ValidationError({ qualificationId: "资质不属于当前供应商" });
  }
  const extension = validateFile(input.filename, input.mimeType);
  const storageKey = `suppliers/${supplier.id}/${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${extension}`;
  await ensureStorageBucket();
  return {
    uploadUrl: createUploadUrl(storageKey),
    storageKey,
    expiresIn: 600
  };
}

export async function createFileMetadata(
  actorId: bigint,
  input: {
    supplierId: number;
    qualificationId?: number | null;
    filename: string;
    mimeType: string;
    sizeBytes: number;
    fileType: string;
    storageKey: string;
    sha256?: string | null;
  },
  requestSource?: string
) {
  validateFile(input.filename, input.mimeType);
  const expectedPrefix = `suppliers/${input.supplierId}/`;
  if (!input.storageKey.startsWith(expectedPrefix)) {
    throw new ValidationError({ storageKey: "存储键与供应商不匹配" });
  }
  return prisma.$transaction(async (tx) => {
    const supplier = await tx.supplier.findFirst({
      where: { id: BigInt(input.supplierId), deletedAt: null },
      select: { id: true }
    });
    if (!supplier) throw new NotFoundError("供应商不存在");
    const file = await tx.storedFile.create({
      data: {
        supplierId: supplier.id,
        qualificationId: input.qualificationId ? BigInt(input.qualificationId) : null,
        fileType: input.fileType,
        storageKey: input.storageKey,
        originalName: input.filename,
        mimeType: input.mimeType,
        sizeBytes: BigInt(input.sizeBytes),
        sha256: input.sha256?.toLowerCase() ?? null,
        uploadedBy: actorId
      }
    });
    await writeAudit(tx, {
      actorId,
      action: "file_uploaded",
      entityType: "supplier",
      entityId: supplier.id,
      changes: { fileId: file.id, filename: file.originalName, sizeBytes: input.sizeBytes },
      requestSource
    });
    return file;
  });
}

export async function getFileDownloadUrl(id: string) {
  let fileId: bigint;
  try {
    fileId = BigInt(id);
  } catch {
    throw new NotFoundError("附件不存在");
  }
  const file = await prisma.storedFile.findUnique({ where: { id: fileId } });
  if (!file) throw new NotFoundError("附件不存在");
  return { url: createDownloadUrl(file.storageKey), expiresIn: 300 };
}

export async function deleteFile(id: string, actorId: bigint, requestSource?: string) {
  let fileId: bigint;
  try {
    fileId = BigInt(id);
  } catch {
    throw new NotFoundError("附件不存在");
  }
  const file = await prisma.storedFile.findUnique({ where: { id: fileId } });
  if (!file) throw new NotFoundError("附件不存在");
  await deleteStoredObject(file.storageKey);
  await prisma.$transaction(async (tx) => {
    await tx.storedFile.delete({ where: { id: fileId } });
    await writeAudit(tx, {
      actorId,
      action: "file_deleted",
      entityType: "supplier",
      entityId: file.supplierId,
      changes: { fileId, filename: file.originalName, storageKey: file.storageKey },
      requestSource
    });
  });
  return file;
}
