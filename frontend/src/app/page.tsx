"use client";

import { useEffect, useRef, useState } from "react";
import { SearchBar } from "@/components/search-bar";
import { ProductCard } from "@/components/product-card";
import { Pagination } from "@/components/pagination";
import { fetchProducts, type Product } from "@/lib/api";

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");

  const triggerRef = useRef(0);

  const doSearch = () => {
    setPagination((prev) => ({ ...prev, page: 1 }));
    setIsLoading(true);
    setError(null);
    triggerRef.current += 1;
    setProducts([]);
  };

  const goPage = (p: number) => {
    setPagination((prev) => ({ ...prev, page: p }));
    setIsLoading(true);
    setError(null);
    triggerRef.current += 1;
  };

  useEffect(() => {
    const trigger = triggerRef.current;
    let cancelled = false;

    fetchProducts({
      keyword: keyword || undefined,
      category: category || undefined,
      sort,
      page: pagination.page,
      pageSize: 20,
    })
      .then((result) => {
        if (!cancelled && trigger === triggerRef.current) {
          setProducts(result.data);
          setPagination(result.pagination);
          setIsLoading(false);
        }
      })
      .catch((e) => {
        if (!cancelled && trigger === triggerRef.current) {
          setError(e instanceof Error ? e.message : "加载失败");
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [keyword, category, sort, pagination.page]);

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-950">校园二手交易</h1>
        <p className="mt-2 text-slate-500">
          发现闲置好物，让物品在校园里继续发光
        </p>
      </div>

      <div className="mb-8">
        <SearchBar
          keyword={keyword}
          category={category}
          sort={sort}
          onKeywordChange={setKeyword}
          onCategoryChange={setCategory}
          onSortChange={setSort}
          onSearch={doSearch}
        />
      </div>

      <section aria-label="商品列表">
        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-900">
            <p className="font-semibold">加载失败</p>
            <p className="mt-2 text-sm">{error}</p>
          </div>
        ) : isLoading ? (
          <div
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="正在加载"
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        ) : products.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <Pagination
              page={pagination.page}
              pageSize={pagination.pageSize}
              total={pagination.total}
              onPageChange={goPage}
            />
          </>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-lg font-semibold text-slate-700">暂无商品</p>
            <p className="mt-2 text-sm text-slate-500">
              {keyword || category
                ? "没有找到匹配的商品，试试其他关键词或分类"
                : "还没有人发布商品，快来成为第一个"}
            </p>
          </div>
        )}
      </section>

      <footer className="mt-16 border-t border-slate-200 pt-8 text-center text-sm text-slate-400">
        校园二手交易平台 · Next.js · Midway.js · SQLite
      </footer>
    </main>
  );
}
