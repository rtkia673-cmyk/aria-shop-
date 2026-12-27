"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2 } from "lucide-react";
import { formatPrice } from "@/lib/format";

type Suggestion = {
  id: string;
  title: string;
  slug: string;
  image: string;
  price: number;
  discountPrice: number | null;
};

/** نوار جستجو با پیشنهاد زنده محصولات */
export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const q = query.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}&limit=6`);
        const data = await res.json();
        setSuggestions(Array.isArray(data.products) ? data.products : []);
        setOpen(true);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    router.push(`/products?q=${encodeURIComponent(q)}`);
  }

  function goToProduct(slug: string) {
    setOpen(false);
    setQuery("");
    router.push(`/products/${slug}`);
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={onSubmit}>
        <div className="relative">
          <input
            type="search"
            name="q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => suggestions.length > 0 && setOpen(true)}
            placeholder="جستجو در محصولات..."
            className="input ps-11"
            autoComplete="off"
          />
          {loading ? (
            <Loader2 className="absolute start-3.5 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin text-primary-500" />
          ) : (
            <Search className="absolute start-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          )}
        </div>
      </form>

      {open && suggestions.length > 0 && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card-hover">
          <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto scrollbar-thin">
            {suggestions.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => goToProduct(item.slug)}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-start transition hover:bg-slate-50"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-12 w-12 flex-none rounded-lg border border-slate-100 object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-700">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-primary-700">
                      {formatPrice(item.discountPrice ?? item.price)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              router.push(`/products?q=${encodeURIComponent(query.trim())}`);
            }}
            className="w-full border-t border-slate-100 bg-slate-50/60 py-2.5 text-center text-xs font-medium text-primary-700 transition hover:bg-primary-50"
          >
            مشاهده همه نتایج
          </button>
        </div>
      )}
    </div>
  );
}
