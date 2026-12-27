import Link from "next/link";
import { ArrowLeft, Plus, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ADMIN_PER_PAGE } from "@/lib/constants";
import { formatNumber, formatPrice, getDiscountPercent } from "@/lib/format";
import Pagination from "@/components/ui/Pagination";
import DeleteProductButton from "@/components/admin/DeleteProductButton";

export const metadata = { title: "مدیریت محصولات" };

function one(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = one(sp.q).trim();
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const created = one(sp.created) === "1";
  const updated = one(sp.updated) === "1";

  const where = q ? { title: { contains: q } } : {};

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ADMIN_PER_PAGE,
      take: ADMIN_PER_PAGE,
    }),
    prisma.product.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / ADMIN_PER_PAGE));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-slate-800">مدیریت محصولات</h1>
        <Link href="/admin/products/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          افزودن محصول
        </Link>
      </div>

      {created && (
        <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          محصول با موفقیت افزوده شد.
        </p>
      )}
      {updated && (
        <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          تغییرات محصول ذخیره شد.
        </p>
      )}

      {/* جستجو */}
      <form action="/admin/products" method="get" className="mt-5 flex gap-2.5">
        <div className="relative max-w-xs flex-1">
          <input
            name="q"
            defaultValue={q}
            placeholder="جستجوی عنوان محصول..."
            className="input ps-10"
          />
          <Search className="absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        </div>
        <button type="submit" className="btn-outline">
          جستجو
        </button>
      </form>

      {/* جدول */}
      <div className="card mt-5 overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead className="border-b border-slate-100 bg-slate-50/60">
            <tr>
              <th className="table-th">محصول</th>
              <th className="table-th">دسته</th>
              <th className="table-th">قیمت</th>
              <th className="table-th">موجودی</th>
              <th className="table-th">فروش</th>
              <th className="table-th text-end">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-400">
                  محصولی یافت نشد.
                </td>
              </tr>
            )}
            {products.map((product) => {
              const percent = getDiscountPercent(product.price, product.discountPrice);
              const effective = product.discountPrice ?? product.price;
              return (
                <tr key={product.id} className="transition hover:bg-slate-50/60">
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.image}
                        alt={product.title}
                        className="h-12 w-12 flex-none rounded-lg border border-slate-100 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="line-clamp-1 font-bold text-slate-700">{product.title}</p>
                        <p dir="ltr" className="mt-0.5 text-[11px] text-slate-400">
                          /{product.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="table-td text-slate-500">{product.category.name}</td>
                  <td className="table-td">
                    {percent !== null && (
                      <span className="block text-xs text-slate-400 line-through">
                        {formatPrice(product.price)}
                      </span>
                    )}
                    <span className="font-bold text-slate-700">{formatPrice(effective)}</span>
                    {percent !== null && (
                      <span className="badge ms-2 bg-rose-100 text-rose-600">
                        {formatNumber(percent)}٪
                      </span>
                    )}
                  </td>
                  <td className="table-td">
                    <span
                      className={`badge ${
                        product.stock === 0
                          ? "bg-rose-100 text-rose-700"
                          : product.stock <= 5
                            ? "bg-amber-100 text-amber-700"
                            : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {formatNumber(product.stock)} عدد
                    </span>
                  </td>
                  <td className="table-td text-slate-500">{formatNumber(product.soldCount)}</td>
                  <td className="table-td">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-primary-50 hover:text-primary-700"
                        title="ویرایش"
                      >
                        <ArrowLeft className="h-4 w-4 rotate-180" />
                      </Link>
                      <DeleteProductButton productId={product.id} title={product.title} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        searchParams={{ q: q || undefined }}
        basePath="/admin/products"
      />
    </div>
  );
}
