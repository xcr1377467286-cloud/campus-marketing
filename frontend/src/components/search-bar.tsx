"use client";

import { useState } from "react";

const CATEGORIES = [
  "全部",
  "数码电子",
  "书籍教材",
  "生活用品",
  "服饰美妆",
  "运动户外",
  "其他",
];

const SORTS = [
  { value: "newest", label: "最新发布" },
  { value: "price_asc", label: "价格从低到高" },
  { value: "price_desc", label: "价格从高到低" },
];

type Props = {
  keyword: string;
  category: string;
  sort: string;
  onKeywordChange: (kw: string) => void;
  onCategoryChange: (cat: string) => void;
  onSortChange: (sort: string) => void;
  onSearch: () => void;
};

export function SearchBar({
  keyword,
  category,
  sort,
  onKeywordChange,
  onCategoryChange,
  onSortChange,
  onSearch,
}: Props) {
  const [input, setInput] = useState(keyword);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onKeywordChange(input);
    onSearch();
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="搜索商品..."
          maxLength={80}
          className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        />
        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          搜索
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => {
          const isActive = cat === "全部" ? !category : category === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                onCategoryChange(cat === "全部" ? "" : cat);
                onSearch();
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat}
            </button>
          );
        })}

        <span className="mx-2 text-slate-300">|</span>

        {SORTS.map((s) => (
          <button
            key={s.value}
            onClick={() => {
              onSortChange(s.value);
              onSearch();
            }}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              sort === s.value
                ? "bg-slate-800 text-white"
                : "bg-slate-100 text-slate-500 hover:bg-slate-200"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
