import { ValidationError } from "./http-errors";

export function parseRegisterInput(body: unknown): {
  username: string;
  password: string;
  campus: string;
  phone: string;
} {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ValidationError("请求体必须是对象");
  }

  const input = body as Record<string, unknown>;

  const username = typeof input.username === "string" ? input.username.trim() : "";
  if (username.length < 2 || username.length > 20) {
    throw new ValidationError("用户名需要 2-20 个字符");
  }
  if (!/^[\w\u4e00-\u9fff]+$/.test(username)) {
    throw new ValidationError("用户名仅允许中英文、数字和下划线");
  }

  const password = typeof input.password === "string" ? input.password : "";
  if (password.length < 6 || password.length > 100) {
    throw new ValidationError("密码需要 6-100 个字符");
  }

  const campus =
    typeof input.campus === "string" ? input.campus.trim().slice(0, 50) : "";
  const phone =
    typeof input.phone === "string" ? input.phone.trim().slice(0, 20) : "";

  return { username, password, campus, phone };
}

export function parseLoginInput(body: unknown): {
  username: string;
  password: string;
} {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ValidationError("请求体必须是对象");
  }

  const input = body as Record<string, unknown>;

  const username = typeof input.username === "string" ? input.username.trim() : "";
  if (!username) {
    throw new ValidationError("请输入用户名");
  }

  const password = typeof input.password === "string" ? input.password : "";
  if (!password) {
    throw new ValidationError("请输入密码");
  }

  return { username, password };
}
