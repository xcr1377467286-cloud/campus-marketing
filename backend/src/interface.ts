export interface Course {
  id: number;
  title: string;
  description: string;
  createdAt: string;
}

export interface CreateCourseInput {
  title: string;
  description: string;
}

export interface User {
  id: number;
  username: string;
  campus: string;
  phone: string;
  avatar: string;
  createdAt: string;
}

export interface UserWithToken {
  user: User;
  token: string;
}

export interface RegisterInput {
  username: string;
  password: string;
  campus?: string;
  phone?: string;
}

export interface LoginInput {
  username: string;
  password: string;
}

export type ProductStatus = "available" | "reserved" | "sold";
export type ProductCategory = "数码电子" | "书籍教材" | "生活用品" | "服饰美妆" | "运动户外" | "其他";
export type ProductCondition = "全新" | "几乎全新" | "轻微使用痕迹" | "明显使用痕迹";
export type SortOrder = "newest" | "price_asc" | "price_desc";

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  originalPrice: number | null;
  category: ProductCategory;
  condition: ProductCondition;
  images: string[];
  status: ProductStatus;
  sellerId: number;
  seller?: User;
  buyerId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInput {
  title: string;
  description: string;
  price: number;
  originalPrice?: number | null;
  category: ProductCategory;
  condition: ProductCondition;
  images?: string[];
}

export interface UpdateProductInput {
  title?: string;
  description?: string;
  price?: number;
  originalPrice?: number | null;
  category?: ProductCategory;
  condition?: ProductCondition;
  images?: string[];
  status?: ProductStatus;
}

export interface ProductListParams {
  keyword?: string;
  category?: string;
  sort?: SortOrder;
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}

export interface Transaction {
  id: number;
  productId: number;
  sellerId: number;
  buyerId: number;
  status: string;
  createdAt: string;
}

export interface TransactionDetail {
  id: number;
  product: Product;
  status: string;
  createdAt: string;
}
