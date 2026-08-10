export const VALID_CATEGORIES = [
  "数码电子",
  "书籍教材",
  "生活用品",
  "服饰美妆",
  "运动户外",
  "其他",
] as const;

export const VALID_CONDITIONS = [
  "全新",
  "几乎全新",
  "轻微使用痕迹",
  "明显使用痕迹",
] as const;

export type ProductCategory = (typeof VALID_CATEGORIES)[number];
export type ProductCondition = (typeof VALID_CONDITIONS)[number];

export function parseProductInput(body: unknown): {
  title: string;
  description: string;
  price: number;
  originalPrice: number | null;
  category: ProductCategory;
  condition: ProductCondition;
  images: string[];
} {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new TypeError("请求体必须是对象");
  }

  const input = body as Record<string, unknown>;

  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (title.length < 2 || title.length > 80) {
    throw new TypeError("标题需要 2-80 个字符");
  }

  const description =
    typeof input.description === "string" ? input.description.trim() : "";
  if (description.length < 2 || description.length > 500) {
    throw new TypeError("描述需要 2-500 个字符");
  }

  const price = Number(input.price);
  if (!Number.isFinite(price) || price <= 0) {
    throw new TypeError("价格必须大于 0");
  }

  const originalPriceRaw = input.originalPrice;
  let originalPrice: number | null = null;
  if (originalPriceRaw !== undefined && originalPriceRaw !== null) {
    originalPrice = Number(originalPriceRaw);
    if (!Number.isFinite(originalPrice) || originalPrice < price) {
      throw new TypeError("原价必须大于等于售价");
    }
  }

  const category = input.category;
  if (
    typeof category !== "string" ||
    !(VALID_CATEGORIES as readonly string[]).includes(category)
  ) {
    throw new TypeError("无效的商品分类");
  }

  const condition = input.condition;
  if (
    typeof condition !== "string" ||
    !(VALID_CONDITIONS as readonly string[]).includes(condition)
  ) {
    throw new TypeError("无效的商品成色");
  }

  let images: string[] = [];
  if (Array.isArray(input.images)) {
    images = input.images
      .filter((img): img is string => typeof img === "string" && img.length > 0)
      .slice(0, 9);
  }

  return {
    title,
    description,
    price,
    originalPrice,
    category: category as ProductCategory,
    condition: condition as ProductCondition,
    images,
  };
}

export function parseProductUpdateInput(body: unknown): {
  title?: string;
  description?: string;
  price?: number;
  originalPrice?: number | null;
  category?: ProductCategory;
  condition?: ProductCondition;
  images?: string[];
  status?: "available" | "sold";
} {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new TypeError("请求体必须是对象");
  }

  const input = body as Record<string, unknown>;
  const result: Record<string, unknown> = {};

  if (input.title !== undefined) {
    const title = typeof input.title === "string" ? input.title.trim() : "";
    if (title.length < 2 || title.length > 80) {
      throw new TypeError("标题需要 2-80 个字符");
    }
    result.title = title;
  }

  if (input.description !== undefined) {
    const description =
      typeof input.description === "string" ? input.description.trim() : "";
    if (description.length < 2 || description.length > 500) {
      throw new TypeError("描述需要 2-500 个字符");
    }
    result.description = description;
  }

  if (input.price !== undefined) {
    const price = Number(input.price);
    if (!Number.isFinite(price) || price <= 0) {
      throw new TypeError("价格必须大于 0");
    }
    result.price = price;
  }

  if (input.originalPrice !== undefined) {
    if (input.originalPrice === null) {
      result.originalPrice = null;
    } else {
      const op = Number(input.originalPrice);
      if (!Number.isFinite(op) || op <= 0) {
        throw new TypeError("原价必须大于 0");
      }
      result.originalPrice = op;
    }
  }

  if (input.category !== undefined) {
    if (
      typeof input.category !== "string" ||
      !(VALID_CATEGORIES as readonly string[]).includes(input.category)
    ) {
      throw new TypeError("无效的商品分类");
    }
    result.category = input.category;
  }

  if (input.condition !== undefined) {
    if (
      typeof input.condition !== "string" ||
      !(VALID_CONDITIONS as readonly string[]).includes(input.condition)
    ) {
      throw new TypeError("无效的商品成色");
    }
    result.condition = input.condition;
  }

  if (input.images !== undefined) {
    if (Array.isArray(input.images)) {
      result.images = input.images
        .filter(
          (img): img is string => typeof img === "string" && img.length > 0,
        )
        .slice(0, 9);
    } else {
      result.images = [];
    }
  }

  if (input.status !== undefined) {
    if (input.status !== "available" && input.status !== "sold") {
      throw new TypeError("无效的商品状态");
    }
    result.status = input.status;
  }

  return result;
}
