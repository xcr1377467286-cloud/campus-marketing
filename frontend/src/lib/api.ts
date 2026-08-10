export type User = {
  id: number;
  username: string;
  campus: string;
  phone: string;
  avatar: string;
  createdAt: string;
};

export type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  originalPrice: number | null;
  category: string;
  condition: string;
  images: string[];
  status: string;
  sellerId: number;
  seller?: User;
  buyerId: number | null;
  isFavorited?: boolean;
  createdAt: string;
  updatedAt: string;
};

type Pagination = {
  page: number;
  pageSize: number;
  total: number;
};

type ProductListData = {
  data: Product[];
  pagination: Pagination;
};

type AuthData = {
  user: User;
  token: string;
};

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

export type ProductFilters = {
  keyword?: string;
  category?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
};

export async function fetchHealth(): Promise<{
  status: string;
  service: string;
  timestamp: string;
}> {
  const res = await fetch("/api/health");
  if (!res.ok) throw new Error("API 连接失败");
  return res.json();
}

export async function fetchProducts(
  filters: ProductFilters,
): Promise<ProductListData> {
  const params = new URLSearchParams();
  if (filters.keyword) params.set("keyword", filters.keyword);
  if (filters.category) params.set("category", filters.category);
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.pageSize) params.set("pageSize", String(filters.pageSize));

  const url = `/api/products${params.toString() ? "?" + params.toString() : ""}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("获取商品列表失败");
  return res.json();
}

export async function fetchProduct(id: number): Promise<Product> {
  const res = await fetch(`/api/products/${id}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("获取商品详情失败");
  const json = await res.json();
  return json.data;
}

export async function createProduct(
  data: Record<string, unknown>,
): Promise<Product> {
  const res = await fetch("/api/products", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message ?? "发布失败");
  }
  const json = await res.json();
  return json.data;
}

export async function updateProduct(
  id: number,
  data: Record<string, unknown>,
): Promise<Product> {
  const res = await fetch(`/api/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message ?? "更新失败");
  }
  const json = await res.json();
  return json.data;
}

export async function deleteProduct(id: number): Promise<void> {
  const res = await fetch(`/api/products/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message ?? "删除失败");
  }
}

export async function buyProduct(id: number): Promise<void> {
  const res = await fetch(`/api/products/${id}/buy`, {
    method: "POST",
    headers: authHeaders(),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message ?? "购买失败");
  }
}

export async function toggleFavorite(
  id: number,
): Promise<{ favorited: boolean }> {
  const res = await fetch(`/api/products/${id}/favorite`, {
    method: "POST",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("操作失败");
  return res.json();
}

export async function fetchFavorites(
  page = 1,
  pageSize = 20,
): Promise<ProductListData> {
  const res = await fetch(
    `/api/favorites?page=${page}&pageSize=${pageSize}`,
    { headers: authHeaders() },
  );
  if (!res.ok) throw new Error("获取收藏失败");
  return res.json();
}

export async function register(data: {
  username: string;
  password: string;
  campus: string;
  phone: string;
}): Promise<AuthData> {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message ?? "注册失败");
  }
  const json = await res.json();
  return json.data;
}

export async function login(data: {
  username: string;
  password: string;
}): Promise<AuthData> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message ?? "登录失败");
  }
  const json = await res.json();
  return json.data;
}

export async function fetchMe(): Promise<User | null> {
  const token = getToken();
  if (!token) return null;
  const res = await fetch("/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.data;
}

export async function fetchUser(id: number): Promise<User> {
  const res = await fetch(`/api/users/${id}`);
  if (!res.ok) throw new Error("获取用户信息失败");
  const json = await res.json();
  return json.data;
}

export async function fetchUserProducts(
  id: number,
  page = 1,
  pageSize = 20,
): Promise<ProductListData> {
  const res = await fetch(
    `/api/users/${id}/products?page=${page}&pageSize=${pageSize}`,
  );
  if (!res.ok) throw new Error("获取用户商品失败");
  return res.json();
}

export async function fetchUserPurchases(
  id: number,
): Promise<{ id: number; product: Product; status: string; createdAt: string }[]> {
  const res = await fetch(`/api/users/${id}/purchases`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("获取购买记录失败");
  const json = await res.json();
  return json.data;
}
