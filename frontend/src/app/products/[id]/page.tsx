"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  fetchProduct,
  buyProduct,
  toggleFavorite,
  type Product,
} from "@/lib/api";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [user, setUser] = useState<{ id: number } | null>(null);
  const [favorited, setFavorited] = useState(false);

  const pid = parseInt(id, 10);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then((d) => setUser(d.data))
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!pid) return;
    let cancelled = false;

    fetchProduct(pid)
      .then((p) => {
        if (!cancelled) {
          setProduct(p);
          setFavorited(!!p.isFavorited);
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pid]);

  const handleBuy = async () => {
    if (!confirm("确认购买该商品？")) return;
    try {
      setMessage("");
      await buyProduct(Number(id));
      setMessage("购买成功！");
      router.refresh();
      const updated = await fetchProduct(Number(id));
      setProduct(updated);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "购买失败");
    }
  };

  const handleFavorite = async () => {
    if (!user) {
      setMessage("请先登录");
      return;
    }
    try {
      const result = await toggleFavorite(Number(id));
      setFavorited(result.favorited);
      setMessage(result.favorited ? "已收藏" : "已取消收藏");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "操作失败");
    }
  };

  if (!pid) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-900">
          <p>无效的商品 ID</p>
          <Link href="/" className="mt-4 inline-block text-sm underline">
            返回首页
          </Link>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-2/3 rounded bg-slate-200" />
          <div className="h-64 rounded-2xl bg-slate-200" />
          <div className="h-6 w-1/2 rounded bg-slate-200" />
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-900">
          <p>{error ?? "商品不存在"}</p>
          <Link href="/" className="mt-4 inline-block text-sm underline">
            返回首页
          </Link>
        </div>
      </main>
    );
  }

  const isSeller = user?.id === product.sellerId;

  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <Link
        href="/"
        className="mb-6 inline-block text-sm text-slate-500 transition hover:text-blue-600"
      >
        &larr; 返回列表
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 overflow-hidden rounded-xl bg-slate-100">
          {product.images && product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.title}
              className="aspect-[16/9] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[16/9] items-center justify-center text-6xl">
              📦
            </div>
          )}
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
            {product.category}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {product.condition}
          </span>
          {product.status === "sold" && (
            <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-medium text-rose-700">
              已售出
            </span>
          )}
        </div>

        <h1 className="mb-4 text-2xl font-bold text-slate-900 [overflow-wrap:anywhere]">
          {product.title}
        </h1>

        <p className="mb-6 leading-relaxed text-slate-600 [overflow-wrap:anywhere] whitespace-pre-wrap">
          {product.description}
        </p>

        <div className="mb-6 flex items-baseline gap-3">
          <span className="text-3xl font-bold text-rose-600">
            ¥{product.price}
          </span>
          {product.originalPrice && (
            <span className="text-lg text-slate-400 line-through">
              ¥{product.originalPrice}
            </span>
          )}
        </div>

        {product.seller && (
          <div className="mb-6 border-t border-slate-100 pt-4 text-sm text-slate-500">
            卖家：{product.seller.username}
            {product.seller.campus ? `（${product.seller.campus}）` : ""}
          </div>
        )}

        <div className="text-xs text-slate-400">
          {new Date(product.createdAt).toLocaleString("zh-CN")} 发布
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {isSeller ? (
          <>
            <Link
              href={`/products/${product.id}/edit`}
              className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              编辑
            </Link>
            <button
              onClick={async () => {
                if (!confirm("确定删除？")) return;
                const token = localStorage.getItem("token");
                await fetch(`/api/products/${product.id}`, {
                  method: "DELETE",
                  headers: { Authorization: `Bearer ${token}` },
                });
                router.push("/");
              }}
              className="rounded-xl border border-rose-200 px-6 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
            >
              删除
            </button>
          </>
        ) : product.status === "available" ? (
          <>
            <button
              onClick={handleBuy}
              className="rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-rose-700"
            >
              立即购买
            </button>
            <button
              onClick={handleFavorite}
              className={`rounded-xl border px-6 py-2.5 text-sm font-medium transition ${
                favorited
                  ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                  : "border-slate-300 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {favorited ? "取消收藏" : "收藏"}
            </button>
          </>
        ) : (
          <span className="rounded-xl bg-slate-100 px-6 py-2.5 text-sm text-slate-500">
            该商品已售出
          </span>
        )}
      </div>

      {message && (
        <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
          {message}
        </div>
      )}
    </main>
  );
}
