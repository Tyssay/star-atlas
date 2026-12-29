import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { AppError } from "@/shared/lib/errors";

function jsonReplacer(_key: string, value: unknown) {
  if (typeof value === "bigint") return value.toString();
  return value;
}

export function ok<T>(data: T, meta?: Record<string, unknown>, status = 200) {
  return new NextResponse(
    JSON.stringify({ success: true, data, ...(meta ? { meta } : {}) }, jsonReplacer),
    {
      status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      }
    }
  );
}

export function fail(error: AppError) {
  return new NextResponse(
    JSON.stringify({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.fields ? { fields: error.fields } : {})
      }
    }),
    {
      status: error.status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      }
    }
  );
}

export async function handleRoute(handler: () => Promise<Response>) {
  try {
    return await handler();
  } catch (error) {
    if (error instanceof AppError) {
      return fail(error);
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return fail(new AppError("CONFLICT", "数据已存在，请检查唯一字段", 409));
      }
      if (error.code === "P2025") {
        return fail(new AppError("NOT_FOUND", "记录不存在", 404));
      }
    }
    console.error(error);
    return fail(new AppError("INTERNAL_ERROR", "服务器暂时无法处理请求，请稍后重试", 500));
  }
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new AppError("INVALID_JSON", "请求体不是合法的 JSON", 400);
  }
}
