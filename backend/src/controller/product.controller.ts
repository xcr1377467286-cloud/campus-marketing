import {
  Body,
  Controller,
  Del,
  Get,
  Inject,
  Param,
  Post,
  Put,
} from "@midwayjs/core";
import type { Context } from "@midwayjs/koa";
import { ProductService } from "../service/product.service";
import { UserService } from "../service/user.service";
import {
  parseProductInput,
  parseProductUpdateInput,
} from "../utils/product-input";
import {
  ValidationError,
  ForbiddenError,
  NotFoundError,
} from "../utils/http-errors";

@Controller("/api")
export class ProductController {
  @Inject()
  productService: ProductService;

  @Inject()
  userService: UserService;

  @Inject()
  ctx: Context;

  @Get("/products")
  async listProducts() {
    const q = this.ctx.query;
    const keyword =
      typeof q.keyword === "string" ? q.keyword.trim().slice(0, 80) : undefined;
    const category = typeof q.category === "string" ? q.category : undefined;
    const sort = ["newest", "price_asc", "price_desc"].includes(
      q.sort as string,
    )
      ? (q.sort as "newest" | "price_asc" | "price_desc")
      : "newest";
    const page = Math.max(1, parseInt(String(q.page ?? "1"), 10) || 1);
    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(String(q.pageSize ?? "20"), 10) || 20),
    );

    const result = this.productService.list({
      keyword: keyword || undefined,
      category,
      sort,
      page,
      pageSize,
    });

    return result;
  }

  @Get("/products/:id")
  async getProduct(@Param("id") id: string) {
    const product = this.productService.findById(parseInt(id, 10));
    if (!product) {
      throw new NotFoundError("商品不存在");
    }

    if (product.sellerId) {
      const seller = this.userService.findById(product.sellerId);
      product.seller = seller ?? undefined;
    }

    const authHeader = this.ctx.get("authorization");
    let isFavorited = false;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      const currentUser = this.userService.findByToken(token);
      if (currentUser) {
        isFavorited = this.productService.getFavoriteIds(currentUser.id, [product.id]).has(product.id);
      }
    }

    return { data: { ...product, isFavorited } };
  }

  @Post("/products")
  async createProduct(@Body() body: unknown) {
    let input;
    try {
      input = parseProductInput(body);
    } catch (reason) {
      if (reason instanceof TypeError) {
        throw new ValidationError(reason.message);
      }
      throw reason;
    }
    const currentUser = (this.ctx as Record<string, unknown>)
      .currentUser as { id: number };
    const product = this.productService.create(input, currentUser.id);
    return { data: product };
  }

  @Put("/products/:id")
  async updateProduct(
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    let input;
    try {
      input = parseProductUpdateInput(body);
    } catch (reason) {
      if (reason instanceof TypeError) {
        throw new ValidationError(reason.message);
      }
      throw reason;
    }
    const currentUser = (this.ctx as Record<string, unknown>)
      .currentUser as { id: number };
    const product = this.productService.findById(parseInt(id, 10));
    if (!product) {
      throw new NotFoundError("商品不存在");
    }
    if (product.sellerId !== currentUser.id) {
      throw new ForbiddenError("只能编辑自己的商品");
    }

    const updated = this.productService.update(parseInt(id, 10), input);
    return { data: updated };
  }

  @Del("/products/:id")
  async deleteProduct(@Param("id") id: string) {
    const currentUser = (this.ctx as Record<string, unknown>)
      .currentUser as { id: number };
    const product = this.productService.findById(parseInt(id, 10));
    if (!product) {
      throw new NotFoundError("商品不存在");
    }
    if (product.sellerId !== currentUser.id) {
      throw new ForbiddenError("只能删除自己的商品");
    }

    this.productService.delete(parseInt(id, 10));
    return { success: true };
  }

  @Post("/products/:id/buy")
  async buyProduct(@Param("id") id: string) {
    const currentUser = (this.ctx as Record<string, unknown>)
      .currentUser as { id: number };
    const transaction = this.productService.buy(
      parseInt(id, 10),
      currentUser.id,
    );
    return { data: transaction };
  }

  @Post("/products/:id/favorite")
  async toggleFavorite(@Param("id") id: string) {
    const currentUser = (this.ctx as Record<string, unknown>)
      .currentUser as { id: number };
    const favorited = this.productService.toggleFavorite(
      currentUser.id,
      parseInt(id, 10),
    );
    return { favorited };
  }

  @Get("/favorites")
  async listFavorites() {
    const q = this.ctx.query;
    const page = Math.max(1, parseInt(String(q.page ?? "1"), 10) || 1);
    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(String(q.pageSize ?? "20"), 10) || 20),
    );
    const currentUser = (this.ctx as Record<string, unknown>)
      .currentUser as { id: number };

    return this.productService.getFavorites(currentUser.id, page, pageSize);
  }

  @Get("/users/:id")
  async getUser(@Param("id") id: string) {
    const user = this.userService.findById(parseInt(id, 10));
    if (!user) {
      throw new NotFoundError("用户不存在");
    }
    return { data: user };
  }

  @Get("/users/:id/products")
  async listUserProducts(@Param("id") id: string) {
    const q = this.ctx.query;
    const page = Math.max(1, parseInt(String(q.page ?? "1"), 10) || 1);
    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(String(q.pageSize ?? "20"), 10) || 20),
    );

    return this.productService.getUserProducts(
      parseInt(id, 10),
      page,
      pageSize,
    );
  }

  @Get("/users/:id/purchases")
  async listUserPurchases(@Param("id") id: string) {
    const data = this.productService.getUserPurchases(parseInt(id, 10));
    return { data };
  }
}
