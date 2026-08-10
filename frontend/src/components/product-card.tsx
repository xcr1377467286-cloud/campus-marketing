"use client";

import Link from "next/link";
import type { Product } from "@/lib/api";

const CATEGORY_COLORS: Record<string, string> = {
  "数码电子": "bg-blue-100 text-blue-700",
  "书籍教材": "bg-emerald-100 text-emerald-700",
  "生活用品": "bg-amber-100 text-amber-700",
  "服饰美妆": "bg-pink-100 text-pink-700",
  "运动户外": "bg-green-100 text-green-700",
  "其他": "bg-slate-100 text-slate-700",
};

export function ProductCard({ product }: { product: Product }) {
  const isSold = product.status === "sold";

  return (
    <Link
      href={`/products/${product.id}`}
      className={`group flex min-w-0 flex-col rounded-2xl border border-slate-200 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
        isSold ? "bg-slate-100" : "bg-white"
      }`}
    >
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-t-2xl bg-slate-200">
        {product.images && product.images.length > 0 ? (
          <img
            src={product.images[0]}
            alt={product.title}
            className={`h-full w-full object-cover transition group-hover:scale-105 ${
              isSold ? "opacity-50 grayscale" : ""
            }`}
          />
        ) : (
          <span className={`text-4xl ${isSold ? "opacity-40 grayscale" : ""}`}>
            📦
          </span>
        )}
        {isSold && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <span className="rounded-full bg-white/90 px-4 py-1.5 text-sm font-bold text-slate-600 shadow">
              已售出
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${CATEGORY_COLORS[product.category] ?? CATEGORY_COLORS["其他"]} ${isSold ? "opacity-50" : ""}`}
          >
            {product.category}
          </span>
        </div>

        <h3 className={`text-base font-bold [overflow-wrap:anywhere] group-hover:text-blue-600 ${isSold ? "text-slate-400" : "text-slate-900"}`}>
          {product.title}
        </h3>

        <p className={`line-clamp-2 text-sm leading-relaxed [overflow-wrap:anywhere] ${isSold ? "text-slate-350" : "text-slate-500"}`}>
          {product.description}
        </p>

        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className={`text-lg font-bold ${isSold ? "text-slate-400" : "text-rose-600"}`}>
            ¥{product.price}
          </span>
          {product.originalPrice && (
            <span className={`text-sm line-through ${isSold ? "text-slate-300" : "text-slate-400"}`}>
              ¥{product.originalPrice}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
