import { Config, Destroy, Init, Provide } from "@midwayjs/core";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import type {
  Course,
  CreateCourseInput,
  User,
  Product,
  CreateProductInput,
  UpdateProductInput,
  ProductListParams,
  PaginatedResult,
  Transaction,
  TransactionDetail,
} from "../interface";
import { NotFoundError, ValidationError } from "../utils/http-errors";

type CourseRow = {
  id: number;
  title: string;
  description: string;
  created_at: string;
};

type UserRow = {
  id: number;
  username: string;
  password: string;
  token: string;
  campus: string;
  phone: string;
  avatar: string;
  created_at: string;
};

type ProductRow = {
  id: number;
  title: string;
  description: string;
  price: number;
  original_price: number | null;
  category: string;
  condition_: string;
  images: string;
  status: string;
  seller_id: number;
  buyer_id: number | null;
  created_at: string;
  updated_at: string;
};

type TransactionRow = {
  id: number;
  product_id: number;
  seller_id: number;
  buyer_id: number;
  status: string;
  created_at: string;
};

@Provide()
export class CourseRepository {
  @Config("courseDatabase.path")
  databasePath: string;

  private database: DatabaseSync;

  @Init()
  async initialize() {
    const absolutePath = resolve(process.cwd(), this.databasePath);
    mkdirSync(dirname(absolutePath), { recursive: true });
    this.database = new DatabaseSync(absolutePath);
    this.database.exec("PRAGMA journal_mode=DELETE");
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    this.database.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        token TEXT NOT NULL DEFAULT '',
        campus TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        avatar TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    this.database.exec(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        price REAL NOT NULL,
        original_price REAL,
        category TEXT NOT NULL DEFAULT '其他',
        condition_ TEXT NOT NULL DEFAULT '轻微使用痕迹',
        images TEXT NOT NULL DEFAULT '[]',
        status TEXT NOT NULL DEFAULT 'available',
        seller_id INTEGER NOT NULL,
        buyer_id INTEGER,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (seller_id) REFERENCES users(id)
      )
    `);

    this.database.exec(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        seller_id INTEGER NOT NULL,
        buyer_id INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'completed',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id),
        FOREIGN KEY (seller_id) REFERENCES users(id),
        FOREIGN KEY (buyer_id) REFERENCES users(id)
      )
    `);

    this.database.exec(`
      CREATE TABLE IF NOT EXISTS favorites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, product_id),
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      )
    `);

    const courseRow = this.database
      .prepare("SELECT COUNT(*) AS total FROM courses")
      .get() as { total: number };

    if (courseRow.total === 0) {
      const insert = this.database.prepare(
        "INSERT INTO courses (title, description) VALUES (?, ?)",
      );
      insert.run("HTML 与 CSS", "构建语义清晰、响应式且可访问的页面。");
      insert.run("React 与 Next.js", "理解组件、状态、路由和服务端渲染。");
      insert.run(
        "API 与数据持久化",
        "使用 Midway.js、OpenAPI 和 SQLite 完成全栈闭环。",
      );
    }

    const userRow = this.database
      .prepare("SELECT COUNT(*) AS total FROM users")
      .get() as { total: number };

    const now = new Date().toISOString().replace("T", " ").slice(0, 19);

    if (userRow.total === 0) {
      const insertUser = this.database.prepare(
        "INSERT INTO users (username, password, token, campus, phone, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      );
      insertUser.run("张三", "123456", "seed-token-1", "计算机学院", "13800000001", now);
      insertUser.run("李四", "123456", "seed-token-2", "电子信息学院", "13800000002", now);
      insertUser.run("王五", "123456", "seed-token-3", "机械工程学院", "13800000003", now);
    }

    const productRow = this.database
      .prepare("SELECT COUNT(*) AS total FROM products")
      .get() as { total: number };

    if (productRow.total === 0) {
      const insertProduct = this.database.prepare(
        "INSERT INTO products (title, description, price, original_price, category, condition_, images, status, seller_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'available', ?, ?, ?)",
      );
      insertProduct.run("iPhone 14 128G 黑色", "去年购入，全程带壳贴膜，无划痕无维修，电池健康度 92%，配件齐全。", 3200, null, "数码电子", "轻微使用痕迹", '["https://picsum.photos/seed/iphone14/400/300","https://picsum.photos/seed/iphone14b/400/300"]', 1, now, now);
      insertProduct.run("高等数学（同济第七版）", "考研用书，轻微标记，整体很新，附赠笔记一本。", 15, null, "书籍教材", "轻微使用痕迹", '["https://picsum.photos/seed/mathbook/400/300"]', 1, now, now);
      insertProduct.run("台灯 LED 护眼台灯", "三档调光，USB 充电，用了半年，功能完好。", 35, 79, "生活用品", "几乎全新", '["https://picsum.photos/seed/lamp/400/300"]', 2, now, now);
      insertProduct.run("机械键盘 Cherry 青轴", "买来用了一个月，不习惯青轴手感故出。型号 MX 3.0S，成色极新。", 280, 599, "数码电子", "几乎全新", '["https://picsum.photos/seed/keyboard/400/300","https://picsum.photos/seed/keyboard2/400/300"]', 2, now, now);
      insertProduct.run("数据科学入门 Python 编程", "O'Reilly 经典教材，中文版，全新未拆封。", 45, 89, "书籍教材", "全新", '["https://picsum.photos/seed/pythonbook/400/300"]', 3, now, now);
      insertProduct.run("雅迪电动车 48V 20Ah", "毕业出，八成新，电池续航约 40 公里，带充电器。校内自取。", 850, 1899, "生活用品", "明显使用痕迹", '["https://picsum.photos/seed/ebike/400/300","https://picsum.photos/seed/ebike2/400/300"]', 3, now, now);
      insertProduct.run("Nike Air Force 1 白色 42码", "只穿过两次，几乎全新，购买于官方旗舰店。", 420, 799, "服饰美妆", "几乎全新", '["https://picsum.photos/seed/nikeaf1/400/300"]', 1, now, now);
      insertProduct.run("瑜伽垫 加厚防滑 NBR", "买来没用几次，搬家出，9 成新，送绑带。", 20, 49, "运动户外", "轻微使用痕迹", '["https://picsum.photos/seed/yogamat/400/300"]', 2, now, now);
    }
  }

  listAll(): Course[] {
    const rows = this.database
      .prepare(
        "SELECT id, title, description, created_at FROM courses ORDER BY id ASC",
      )
      .all() as CourseRow[];

    return rows.map(mapCourse);
  }

  searchByKeyword(keyword: string): Course[] {
    const escapedKeyword = escapeLikeKeyword(keyword);
    const rows = this.database
      .prepare(
        `SELECT id, title, description, created_at
         FROM courses
         WHERE title LIKE ? ESCAPE '\\'
            OR description LIKE ? ESCAPE '\\'
         ORDER BY id ASC`,
      )
      .all(`%${escapedKeyword}%`, `%${escapedKeyword}%`) as CourseRow[];

    return rows.map(mapCourse);
  }

  create(input: CreateCourseInput): Course {
    const result = this.database
      .prepare("INSERT INTO courses (title, description) VALUES (?, ?)")
      .run(input.title.trim(), input.description.trim());
    const row = this.database
      .prepare(
        "SELECT id, title, description, created_at FROM courses WHERE id = ?",
      )
      .get(result.lastInsertRowid) as CourseRow;

    return mapCourse(row);
  }

  createUser(
    username: string,
    password: string,
    campus: string,
    phone: string,
  ): { user: User; token: string } {
    const existing = this.database
      .prepare("SELECT id FROM users WHERE username = ?")
      .get(username) as UserRow | undefined;
    if (existing) {
      throw new ValidationError("用户名已被注册");
    }

    const token = randomUUID();
    const result = this.database
      .prepare(
        "INSERT INTO users (username, password, token, campus, phone) VALUES (?, ?, ?, ?, ?)",
      )
      .run(username, password, token, campus, phone);

    const row = this.database
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(result.lastInsertRowid) as UserRow;

    return { user: mapUser(row), token };
  }

  loginUser(username: string, password: string): { user: User; token: string } {
    const row = this.database
      .prepare("SELECT * FROM users WHERE username = ?")
      .get(username) as UserRow | undefined;

    if (!row || row.password !== password) {
      throw new ValidationError("用户名或密码错误");
    }

    const token = randomUUID();
    this.database
      .prepare("UPDATE users SET token = ? WHERE id = ?")
      .run(token, row.id);

    return { user: mapUser({ ...row, token }), token };
  }

  findUserByToken(token: string): User | null {
    const row = this.database
      .prepare("SELECT * FROM users WHERE token = ?")
      .get(token) as UserRow | undefined;

    if (!row) return null;
    return mapUser(row);
  }

  findUserById(id: number): User | null {
    const row = this.database
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(id) as UserRow | undefined;

    if (!row) return null;
    return mapUser(row);
  }

  listProducts(params: ProductListParams): PaginatedResult<Product> {
    const conditions: string[] = [];
    const values: (string | number)[] = [];

    if (params.keyword) {
      const escaped = escapeLikeKeyword(params.keyword);
      conditions.push(
        "(title LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\')",
      );
      values.push(`%${escaped}%`, `%${escaped}%`);
    }

    if (
      params.category &&
      [
        "数码电子",
        "书籍教材",
        "生活用品",
        "服饰美妆",
        "运动户外",
        "其他",
      ].includes(params.category)
    ) {
      conditions.push("category = ?");
      values.push(params.category);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countRow = this.database
      .prepare(`SELECT COUNT(*) AS total FROM products ${where}`)
      .get(...values) as { total: number };

    const total = countRow.total;

    let orderClause = "ORDER BY CASE WHEN status = 'sold' THEN 1 ELSE 0 END, created_at DESC";
    if (params.sort === "price_asc") orderClause = "ORDER BY CASE WHEN status = 'sold' THEN 1 ELSE 0 END, price ASC";
    else if (params.sort === "price_desc") orderClause = "ORDER BY CASE WHEN status = 'sold' THEN 1 ELSE 0 END, price DESC";

    const offset = (params.page - 1) * params.pageSize;

    const allValues = [...values, params.pageSize, offset];
    const rows = this.database
      .prepare(
        `SELECT * FROM products ${where} ${orderClause} LIMIT ? OFFSET ?`,
      )
      .all(...allValues) as ProductRow[];

    return {
      data: rows.map((r) => mapProduct(r)),
      pagination: {
        page: params.page,
        pageSize: params.pageSize,
        total,
      },
    };
  }

  findProductById(id: number): Product | null {
    const row = this.database
      .prepare("SELECT * FROM products WHERE id = ?")
      .get(id) as ProductRow | undefined;
    if (!row) return null;
    return mapProduct(row);
  }

  getProductById(id: number): Product {
    const product = this.findProductById(id);
    if (!product) throw new NotFoundError("商品不存在");
    return product;
  }

  createProduct(input: CreateProductInput, sellerId: number): Product {
    const images = JSON.stringify(input.images ?? []);
    const originalPrice = input.originalPrice ?? null;
    const now = new Date().toISOString().replace("T", " ").slice(0, 19);

    const result = this.database
      .prepare(
        `INSERT INTO products (title, description, price, original_price, category, condition_, images, status, seller_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'available', ?, ?, ?)`,
      )
      .run(
        input.title,
        input.description,
        input.price,
        originalPrice,
        input.category,
        input.condition,
        images,
        sellerId,
        now,
        now,
      );

    return this.getProductById(Number(result.lastInsertRowid));
  }

  updateProduct(id: number, input: UpdateProductInput): Product {
    this.getProductById(id);
    const sets: string[] = [];
    const values: (string | number | null)[] = [];

    if (input.title !== undefined) {
      sets.push("title = ?");
      values.push(input.title);
    }
    if (input.description !== undefined) {
      sets.push("description = ?");
      values.push(input.description);
    }
    if (input.price !== undefined) {
      sets.push("price = ?");
      values.push(input.price);
    }
    if (input.originalPrice !== undefined) {
      sets.push("original_price = ?");
      values.push(input.originalPrice);
    }
    if (input.category !== undefined) {
      sets.push("category = ?");
      values.push(input.category);
    }
    if (input.condition !== undefined) {
      sets.push("condition_ = ?");
      values.push(input.condition);
    }
    if (input.images !== undefined) {
      sets.push("images = ?");
      values.push(JSON.stringify(input.images));
    }
    if (input.status !== undefined) {
      sets.push("status = ?");
      values.push(input.status);
    }

    if (sets.length > 0) {
      sets.push("updated_at = ?");
      values.push(new Date().toISOString().replace("T", " ").slice(0, 19));
      values.push(id);
      this.database
        .prepare(`UPDATE products SET ${sets.join(", ")} WHERE id = ?`)
        .run(...values);
    }

    return this.getProductById(id);
  }

  deleteProduct(id: number): void {
    this.database.prepare("DELETE FROM favorites WHERE product_id = ?").run(id);
    this.database
      .prepare("DELETE FROM transactions WHERE product_id = ?")
      .run(id);
    this.database.prepare("DELETE FROM products WHERE id = ?").run(id);
  }

  buyProduct(productId: number, buyerId: number): Transaction {
    const product = this.getProductById(productId);

    if (product.sellerId === buyerId) {
      throw new ValidationError("不能购买自己的商品");
    }

    if (product.status !== "available") {
      throw new ValidationError("该商品已售出或已下架");
    }

    const now = new Date().toISOString().replace("T", " ").slice(0, 19);

    this.database
      .prepare(
        "UPDATE products SET status = 'sold', buyer_id = ?, updated_at = ? WHERE id = ?",
      )
      .run(buyerId, now, productId);

    const result = this.database
      .prepare(
        "INSERT INTO transactions (product_id, seller_id, buyer_id, status, created_at) VALUES (?, ?, ?, 'completed', ?)",
      )
      .run(productId, product.sellerId, buyerId, now);

    const row = this.database
      .prepare("SELECT * FROM transactions WHERE id = ?")
      .get(result.lastInsertRowid) as TransactionRow;

    return mapTransaction(row);
  }

  getUserProducts(
    userId: number,
    page: number,
    pageSize: number,
  ): PaginatedResult<Product> {
    const countRow = this.database
      .prepare("SELECT COUNT(*) AS total FROM products WHERE seller_id = ?")
      .get(userId) as { total: number };

    const rows = this.database
      .prepare(
        "SELECT * FROM products WHERE seller_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?",
      )
      .all(userId, pageSize, (page - 1) * pageSize) as ProductRow[];

    return {
      data: rows.map((r) => mapProduct(r)),
      pagination: { page, pageSize, total: countRow.total },
    };
  }

  getUserPurchases(userId: number): TransactionDetail[] {
    const rows = this.database
      .prepare(
        "SELECT t.*, p.* FROM transactions t JOIN products p ON t.product_id = p.id WHERE t.buyer_id = ? ORDER BY t.created_at DESC",
      )
      .all(userId) as (TransactionRow & ProductRow)[];

    return rows.map((r) => ({
      id: r.id,
      product: mapProduct(r),
      status: r.status,
      createdAt: new Date(
        `${r.created_at.replace(" ", "T")}Z`,
      ).toISOString(),
    }));
  }

  toggleFavorite(userId: number, productId: number): boolean {
    this.getProductById(productId);

    const existing = this.database
      .prepare(
        "SELECT id FROM favorites WHERE user_id = ? AND product_id = ?",
      )
      .get(userId, productId);

    if (existing) {
      this.database
        .prepare("DELETE FROM favorites WHERE user_id = ? AND product_id = ?")
        .run(userId, productId);
      return false;
    }

    this.database
      .prepare("INSERT INTO favorites (user_id, product_id) VALUES (?, ?)")
      .run(userId, productId);
    return true;
  }

  isFavorited(userId: number, productId: number): boolean {
    const row = this.database
      .prepare(
        "SELECT id FROM favorites WHERE user_id = ? AND product_id = ?",
      )
      .get(userId, productId);
    return !!row;
  }

  getFavoriteIds(userId: number, productIds: number[]): Set<number> {
    if (productIds.length === 0) return new Set();
    const placeholders = productIds.map(() => "?").join(",");
    const rows = this.database
      .prepare(
        `SELECT product_id FROM favorites WHERE user_id = ? AND product_id IN (${placeholders})`,
      )
      .all(userId, ...productIds) as { product_id: number }[];
    return new Set(rows.map((r) => r.product_id));
  }

  getFavorites(
    userId: number,
    page: number,
    pageSize: number,
  ): PaginatedResult<Product> {
    const countRow = this.database
      .prepare(
        "SELECT COUNT(*) AS total FROM favorites f JOIN products p ON f.product_id = p.id WHERE f.user_id = ?",
      )
      .get(userId) as { total: number };

    const rows = this.database
      .prepare(
        "SELECT p.* FROM favorites f JOIN products p ON f.product_id = p.id WHERE f.user_id = ? ORDER BY f.created_at DESC LIMIT ? OFFSET ?",
      )
      .all(userId, pageSize, (page - 1) * pageSize) as ProductRow[];

    return {
      data: rows.map((r) => mapProduct(r)),
      pagination: { page, pageSize, total: countRow.total },
    };
  }

  @Destroy()
  close() {
    this.database?.close();
  }
}

function escapeLikeKeyword(keyword: string): string {
  return keyword.replace(/[\\%_]/g, "\\$&");
}

function mapCourse(row: CourseRow): Course {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    createdAt: new Date(`${row.created_at.replace(" ", "T")}Z`).toISOString(),
  };
}

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    username: row.username,
    campus: row.campus,
    phone: row.phone,
    avatar: row.avatar,
    createdAt: new Date(
      `${row.created_at.replace(" ", "T")}Z`,
    ).toISOString(),
  };
}

function mapProduct(row: ProductRow): Product {
  let images: string[] = [];
  try {
    images = JSON.parse(row.images);
    if (!Array.isArray(images)) images = [];
  } catch {
    images = [];
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: row.price,
    originalPrice: row.original_price,
    category: row.category as Product["category"],
    condition: row.condition_ as Product["condition"],
    images,
    status: row.status as Product["status"],
    sellerId: row.seller_id,
    buyerId: row.buyer_id,
    createdAt: new Date(
      `${row.created_at.replace(" ", "T")}Z`,
    ).toISOString(),
    updatedAt: new Date(
      `${row.updated_at.replace(" ", "T")}Z`,
    ).toISOString(),
  };
}

function mapTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    productId: row.product_id,
    sellerId: row.seller_id,
    buyerId: row.buyer_id,
    status: row.status,
    createdAt: new Date(
      `${row.created_at.replace(" ", "T")}Z`,
    ).toISOString(),
  };
}
