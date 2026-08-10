export type ErrorDetail = {
  field: string;
  reason: string;
};

export type ErrorCode =
  | "VALIDATION_FAILED"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "INTERNAL_ERROR";

export class ValidationError extends Error {
  readonly code = "VALIDATION_FAILED" as const;
  readonly status = 400;

  constructor(
    message: string,
    readonly details?: ErrorDetail[],
  ) {
    super(message);
    this.name = "ValidationError";
  }
}

export class UnauthorizedError extends Error {
  readonly code = "UNAUTHORIZED" as const;
  readonly status = 401;

  constructor(message = "请先登录") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  readonly code = "FORBIDDEN" as const;
  readonly status = 403;

  constructor(message = "无权执行此操作") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends Error {
  readonly code = "NOT_FOUND" as const;
  readonly status = 404;

  constructor(message = "资源不存在") {
    super(message);
    this.name = "NotFoundError";
  }
}

type KnownError = {
  code: ErrorCode;
  status: number;
  message: string;
  details?: ErrorDetail[];
};

export function buildApiErrorResponse(
  error: unknown,
  requestId: string,
): {
  status: number;
  errorCode: ErrorCode;
  body: {
    error: {
      code: ErrorCode;
      message: string;
      details?: ErrorDetail[];
    };
    requestId: string;
  };
} {
  if (isKnownError(error)) {
    return {
      status: error.status,
      errorCode: error.code,
      body: {
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
        requestId,
      },
    };
  }

  return {
    status: 500,
    errorCode: "INTERNAL_ERROR",
    body: {
      error: {
        code: "INTERNAL_ERROR",
        message: "服务器开小差了，请稍后再试",
      },
      requestId,
    },
  };
}

function isKnownError(error: unknown): error is KnownError {
  return (
    error instanceof ValidationError ||
    error instanceof UnauthorizedError ||
    error instanceof ForbiddenError ||
    error instanceof NotFoundError ||
    (typeof error === "object" &&
      error !== null &&
      "code" in error &&
      "status" in error &&
      "message" in error &&
      typeof (error as { message: unknown }).message === "string")
  );
}
