import { Logger, Middleware } from "@midwayjs/core";
import type { Context, NextFunction } from "@midwayjs/koa";
import type { ILogger, IMiddleware } from "@midwayjs/core";
import { randomUUID } from "node:crypto";
import { buildApiErrorResponse } from "../utils/http-errors";

@Middleware()
export class ApiHttpMiddleware implements IMiddleware<Context, NextFunction> {
  @Logger("coreLogger")
  logger: ILogger;

  match(ctx: Context): boolean {
    return ctx.path.startsWith("/api/");
  }

  resolve() {
    return async (ctx: Context, next: NextFunction) => {
      const startedAt = Date.now();
      const requestId = resolveRequestId(ctx.get("x-request-id"));
      ctx.set("X-Request-Id", requestId);

      try {
        await next();
      } catch (error) {
        const response = buildApiErrorResponse(error, requestId);
        ctx.status = response.status;
        ctx.body = response.body;

        this.logger.error(ctx.path, {
          requestId,
          status: ctx.status,
          errorCode: response.errorCode,
          durationMs: Date.now() - startedAt,
        });
        return;
      }

      const durationMs = Date.now() - startedAt;
      this.logger.info(ctx.path, {
        requestId,
        status: ctx.status,
        durationMs,
      });
    };
  }
}

function resolveRequestId(headerValue: string): string {
  const normalizedValue = (headerValue ?? "").trim();
  if (/^[A-Za-z0-9][A-Za-z0-9._:-]{0,99}$/.test(normalizedValue)) {
    return normalizedValue;
  }
  return randomUUID();
}
