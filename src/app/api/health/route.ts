import { NextResponse } from "next/server";
import { prisma } from "@/shared/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json(
      { success: true, data: { status: "ok", database: "up", timestamp: new Date().toISOString() } },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: { code: "SERVICE_UNAVAILABLE", message: "数据库连接失败" } },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
