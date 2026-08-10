import { Body, Controller, Get, Inject, Post } from "@midwayjs/core";
import type { Context } from "@midwayjs/koa";
import { UserService } from "../service/user.service";
import { parseRegisterInput, parseLoginInput } from "../utils/user-input";

@Controller("/api/auth")
export class AuthController {
  @Inject()
  userService: UserService;

  @Inject()
  ctx: Context;

  @Post("/register")
  async register(@Body() body: unknown) {
    const input = parseRegisterInput(body);
    const result = this.userService.register(
      input.username,
      input.password,
      input.campus,
      input.phone,
    );
    return { data: result };
  }

  @Post("/login")
  async login(@Body() body: unknown) {
    const input = parseLoginInput(body);
    const result = this.userService.login(input.username, input.password);
    return { data: result };
  }

  @Get("/me")
  async me() {
    const currentUser = (this.ctx as Record<string, unknown>).currentUser;
    if (!currentUser) {
      return { data: null };
    }
    const user = this.userService.findById(
      (currentUser as { id: number }).id,
    );
    return { data: user };
  }
}
