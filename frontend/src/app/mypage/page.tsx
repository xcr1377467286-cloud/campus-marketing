"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  fetchMe,
  fetchUserProducts,
  fetchFavorites,
  fetchUserPurchases,
  type User,
  type Product,
} from "@/lib/api";

export default function MyPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [myProducts, setMyProducts] = useState<Product[]>([]);
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [purchases, setPurchases] = useState<
    { id: number; product: Product; status: string; createdAt: string }[]
  >([]);
  const [tab, setTab] = useState<"products" | "favorites" | "purchases">(
    "products",
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    fetchMe().then((u) => {
      if (!u) {
        localStorage.removeItem("token");
        router.push("/login");
        return;
      }
      setUser(u);

      Promise.all([
        fetchUserProducts(u.id, 1, 50),
        fetchFavorites(1, 50),
        fetchUserPurchases(u.id),
      ])
        .then(([productsRes, favRes, purchasesRes]) => {
          setMyProducts(productsRes.data);
          setFavorites(favRes.data);
          setPurchases(purchasesRes);
        })
        .finally(() => setLoading(false));
    });
  }, [router]);

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-1/3 rounded bg-slate-200" />
          <div className="h-48 rounded-2xl bg-slate-200" />
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-2xl">
            👤
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {user.username}
            </h1>
            <p className="text-sm text-slate-500">
              {user.campus || "未设置校区"}
              {user.phone ? ` · ${user.phone}` : ""}
            </p>
          </div>
        </div>
      </div>

      <div className="mb-6 flex gap-1 rounded-xl bg-slate-100 p-1">
        {[
          { key: "products" as const, label: "我的发布" },
          { key: "favorites" as const, label: "我的收藏" },
          { key: "purchases" as const, label: "购买记录" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
              tab === t.key
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>
      ) : tab === "products" ? (
        myProducts.length > 0 ? (
          <div className="space-y-3">
            {myProducts.map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.id}`}
                className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:shadow-sm"
              >
                <span className="text-3xl">📦</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-slate-900 [overflow-wrap:anywhere]">
                    {p.title}
                  </h3>
                  <p className="text-sm text-slate-500">
                    ¥{p.price}
                    {p.status === "sold" ? " · 已售出" : " · 在售"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-slate-500">还没有发布过商品</p>
        )
      ) : tab === "favorites" ? (
        favorites.length > 0 ? (
          <div className="space-y-3">
            {favorites.map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.id}`}
                className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:shadow-sm"
              >
                <span className="text-3xl">❤️</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-slate-900 [overflow-wrap:anywhere]">
                    {p.title}
                  </h3>
                  <p className="text-sm text-slate-500">
                    ¥{p.price} · {p.category}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-slate-500">还没有收藏商品</p>
        )
      ) : purchases.length > 0 ? (
        <div className="space-y-3">
          {purchases.map((t) => (
            <Link
              key={t.id}
              href={`/products/${t.product.id}`}
              className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:shadow-sm"
            >
              <span className="text-3xl">🛒</span>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-slate-900 [overflow-wrap:anywhere]">
                  {t.product.title}
                </h3>
                <p className="text-sm text-slate-500">
                  ¥{t.product.price} ·{" "}
                  {new Date(t.createdAt).toLocaleDateString("zh-CN")}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="py-12 text-center text-slate-500">还没有购买记录</p>
      )}
    </main>
  );
}
