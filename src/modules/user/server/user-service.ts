import bcrypt from "bcryptjs";
import { writeAudit } from "@/modules/audit";
import { prisma } from "@/shared/lib/db";
import { ConflictError, NotFoundError } from "@/shared/lib/errors";
import type {
  createUserSchema,
  updateUserSchema
} from "@/modules/user/schemas/user";
import type { z } from "zod";

type CreateUserInput = z.infer<typeof createUserSchema>;
type UpdateUserInput = z.infer<typeof updateUserSchema>;

const publicUserSelect = {
  id: true,
  username: true,
  displayName: true,
  role: true,
  status: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true
} as const;

function parseId(value: string) {
  try {
    return BigInt(value);
  } catch {
    throw new NotFoundError("用户不存在");
  }
}

export function listUsers() {
  return prisma.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: publicUserSelect
  });
}

export async function createUser(
  actorId: bigint,
  input: CreateUserInput,
  requestSource?: string
) {
  const passwordHash = await bcrypt.hash(input.password, 12);
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        username: input.username,
        displayName: input.displayName,
        role: input.role,
        passwordHash,
        status: "active"
      },
      select: publicUserSelect
    });
    await writeAudit(tx, {
      actorId,
      action: "user_created",
      entityType: "user",
      entityId: user.id,
      changes: { after: { ...user, password: "[redacted]" } },
      requestSource
    });
    return user;
  });
}

export async function updateUser(
  idValue: string,
  actorId: bigint,
  input: UpdateUserInput,
  requestSource?: string
) {
  const id = parseId(idValue);
  return prisma.$transaction(async (tx) => {
    const before = await tx.user.findUnique({ where: { id }, select: publicUserSelect });
    if (!before) throw new NotFoundError("用户不存在");

    const removesAdmin = before.role === "admin" && before.status === "active" &&
      (input.status === "disabled" || (input.role && input.role !== "admin"));
    if (removesAdmin) {
      const remainingAdmins = await tx.user.count({
        where: { id: { not: id }, role: "admin", status: "active" }
      });
      if (remainingAdmins === 0) {
        throw new ConflictError("不能禁用或降级最后一个有效管理员");
      }
    }

    const data: Record<string, unknown> = {};
    if (input.displayName !== undefined) data.displayName = input.displayName;
    if (input.role !== undefined) data.role = input.role;
    if (input.status !== undefined) data.status = input.status;
    if (input.password !== undefined) data.passwordHash = await bcrypt.hash(input.password, 12);
    const after = await tx.user.update({
      where: { id },
      data,
      select: publicUserSelect
    });
    await writeAudit(tx, {
      actorId,
      action: input.password ? "user_password_reset" : "user_updated",
      entityType: "user",
      entityId: id,
      changes: { before, after, passwordChanged: Boolean(input.password) },
      requestSource
    });
    return after;
  });
}
