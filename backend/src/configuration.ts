import { CommonJSFileDetector, Configuration, Inject } from "@midwayjs/core";
import * as koa from "@midwayjs/koa";
import { join } from "node:path";
import { ApiHttpMiddleware } from "./middleware/api-http.middleware";
import { AuthMiddleware } from "./middleware/auth.middleware";

@Configuration({
  imports: [koa],
  importConfigs: [join(__dirname, "./config")],
  detector: new CommonJSFileDetector(),
})
export class MainConfiguration {
  @Inject()
  koaFramework: koa.Framework;

  async onReady() {
    this.koaFramework.useMiddleware([ApiHttpMiddleware, AuthMiddleware]);
  }
}
