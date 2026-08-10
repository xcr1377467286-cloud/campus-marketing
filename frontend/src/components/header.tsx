"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchMe, type User } from "@/lib/api";

export function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    setLoading(true);
    fetchMe()
      .then(setUser)
      .finally(() => setLoading(false));
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link
          href="/"
          className="text-lg font-bold text-slate-900 transition hover:text-blue-600"
        >
          🎓 校园二手
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          <Link
            href="/products/new"
            className="rounded-full bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700"
          >
            发布商品
          </Link>

          {loading ? (
            <span className="h-8 w-16 animate-pulse rounded bg-slate-200" />
          ) : user ? (
            <div className="flex items-center gap-3">
              <Link
                href="/mypage"
                className="flex items-center gap-2 font-medium text-slate-700 transition hover:text-blue-600"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-sm">
                  👤
                </span>
                {user.username}
              </Link>
              <button
                onClick={handleLogout}
                className="text-slate-400 transition hover:text-red-500"
              >
                退出
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="font-medium text-slate-700 transition hover:text-blue-600"
              >
                登录
              </Link>
              <Link
                href="/register"
                className="rounded-full border border-slate-300 px-4 py-1.5 font-medium text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
              >
                注册
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
