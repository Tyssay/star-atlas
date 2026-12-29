export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
    public fields?: Record<string, string>
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class UnauthorizedError extends AppError {
  constructor() {
    super("UNAUTHORIZED", "请先登录", 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "没有权限执行此操作") {
    super("FORBIDDEN", message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "记录不存在") {
    super("NOT_FOUND", message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super("CONFLICT", message, 409);
  }
}

export class ValidationError extends AppError {
  constructor(fields: Record<string, string>, message = "字段校验失败") {
    super("VALIDATION_ERROR", message, 422, fields);
  }
}
