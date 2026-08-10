import { Middleware } from "@midwayjs/core";
import type { Context, NextFunction } from "@midwayjs/koa";
import type { IMiddleware } from "@midwayjs/core";
import type { UserService } from "../service/user.service";
import { UnauthorizedError } from "../utils/http-errors";

@Middleware()
export class AuthMiddleware implements IMiddleware<Context, NextFunction> {
  match(ctx: Context): boolean {
    if (!ctx.path.startsWith("/api/")) return false;

    const isPublic =
      ctx.path === "/api/health" ||
      ctx.path === "/api/auth/register" ||
      ctx.path === "/api/auth/login" ||
      ctx.path === "/api/courses" ||
      (ctx.method === "GET" && ctx.path === "/api/products") ||
      (ctx.method === "GET" && /^\/api\/products\/\d+$/.test(ctx.path)) ||
      (ctx.method === "GET" && /^\/api\/users\/\d+$/.test(ctx.path)) ||
      (ctx.method === "GET" &&
        /^\/api\/users\/\d+\/products$/.test(ctx.path));

    return !isPublic;
  }

  resolve() {
    return async (ctx: Context, next: NextFunction) => {
      const authHeader = ctx.get("authorization");
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new UnauthorizedError();
      }

      const token = authHeader.slice(7);
      const userService: UserService = await ctx.requestContext.getAsync(
        "userService",
      );
      const user = userService.findByToken(token);

      if (!user) {
        throw new UnauthorizedError();
      }

      (ctx as Record<string, unknown>).currentUser = user;
      await next();
    };
  }
}
