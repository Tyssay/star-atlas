import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const username = process.env.ADMIN_USERNAME?.trim() || "admin";
  const password = process.env.ADMIN_PASSWORD;
  const displayName = process.env.ADMIN_DISPLAY_NAME?.trim() || "系统管理员";

  if (!password || password.length < 10) {
    throw new Error("ADMIN_PASSWORD 必须设置且不少于 10 个字符");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.upsert({
    where: { username },
    create: {
      username,
      displayName,
      passwordHash,
      role: "admin",
      status: "active"
    },
    update: {
      displayName,
      passwordHash,
      role: "admin",
      status: "active"
    }
  });

  console.log(`管理员已就绪：${user.username} (${user.displayName})`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
