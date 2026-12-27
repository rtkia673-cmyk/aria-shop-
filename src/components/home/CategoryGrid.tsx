import Link from "next/link";
import {
  BatteryCharging,
  Camera,
  Cable,
  Headphones,
  Home,
  Keyboard,
  Laptop,
  Lightbulb,
  Mouse,
  Package,
  Smartphone,
  Speaker,
  Tv,
  Watch,
  type LucideIcon,
} from "lucide-react";
import { formatNumber } from "@/lib/format";

type CategoryItem = {
  id: string;
  name: string;
  slug: string;
};

/** آیکون مناسب هر دسته بر اساس اسلاگ */
function categoryIcon(slug: string): LucideIcon {
  if (slug.includes("mobile") || slug.includes("phone")) return Smartphone;
  if (slug.includes("laptop") || slug.includes("computer")) return Laptop;
  if (slug.includes("audio") || slug.includes("headphone")) return Headphones;
  if (slug.includes("watch")) return Watch;
  if (slug.includes("accessor")) return Cable;
  if (slug.includes("home")) return Home;
  if (slug.includes("camera")) return Camera;
  if (slug.includes("speaker")) return Speaker;
  if (slug.includes("lamp") || slug.includes("light")) return Lightbulb;
  if (slug.includes("keyboard")) return Keyboard;
  if (slug.includes("mouse")) return Mouse;
  if (slug.includes("power") || slug.includes("battery")) return BatteryCharging;
  if (slug.includes("tv")) return Tv;
  return Package;
}

/** شبکه دسته‌بندی‌های صفحه اصلی */
export default function CategoryGrid({
  categories,
  productCounts,
}: {
  categories: CategoryItem[];
  productCounts: Record<string, number>;
}) {
  if (categories.length === 0) return null;

  return (
    <section className="mt-12">
      <h2 className="text-xl font-extrabold text-slate-800">خرید بر اساس دسته‌بندی</h2>
      <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((category) => {
          const Icon = categoryIcon(category.slug);
          const count = productCounts[category.id] ?? 0;
          return (
            <Link
              key={category.id}
              href={`/products?category=${encodeURIComponent(category.slug)}`}
              className="card group flex flex-col items-center gap-3 px-4 py-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-card-hover"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 transition-transform duration-300 group-hover:scale-110">
                <Icon className="h-7 w-7" strokeWidth={1.6} />
              </span>
              <span className="text-sm font-bold text-slate-700 transition group-hover:text-primary-700">
                {category.name}
              </span>
              <span className="text-xs text-slate-400">{formatNumber(count)} محصول</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
