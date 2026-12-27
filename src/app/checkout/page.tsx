import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getCartDetails, getEffectivePrice } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { formatNumber, formatPrice } from "@/lib/format";
import CheckoutForm from "@/components/checkout/CheckoutForm";

export const metadata = { title: "تسویه حساب" };

export default async function CheckoutPage() {
  const user = await requireUser();
  const { items, totals, itemCount } = await getCartDetails(user.id);

  if (items.length === 0) {
    redirect("/cart");
  }

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      title: true,
      recipientName: true,
      phone: true,
      province: true,
      city: true,
      postalCode: true,
      line: true,
    },
  });

  return (
    <div className="container py-8">
      <h1 className="mb-6 text-xl font-extrabold text-slate-800">تسویه حساب</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CheckoutForm
            addresses={addresses.map((a) => ({
              id: a.id,
              title: a.title,
              recipientName: a.recipientName,
              phone: a.phone,
              province: a.province,
              city: a.city,
              postalCode: a.postalCode,
              line: a.line,
            }))}
          />
        </div>

        {/* خلاصه سفارش */}
        <aside>
          <div className="card sticky top-24 p-6">
            <h2 className="text-sm font-extrabold text-slate-800">اقلام سفارش</h2>
            <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto scrollbar-thin pe-1">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.product.image}
                    alt={item.product.title}
                    className="h-14 w-14 flex-none rounded-lg border border-slate-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-xs font-bold text-slate-700">
                      {item.product.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {formatNumber(item.quantity)} × {formatPrice(getEffectivePrice(item.product))}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-3 border-t border-dashed border-slate-200 pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">قیمت کالاها ({formatNumber(itemCount)} قلم)</dt>
                <dd className="font-medium text-slate-700">{formatPrice(totals.subtotal)}</dd>
              </div>
              {totals.discount > 0 && (
                <div className="flex items-center justify-between">
                  <dt className="text-rose-600">تخفیف</dt>
                  <dd className="font-medium text-rose-600">{formatPrice(totals.discount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">هزینه ارسال</dt>
                <dd className="font-medium text-slate-700">
                  {totals.shippingCost === 0 ? (
                    <span className="text-emerald-600">رایگان</span>
                  ) : (
                    formatPrice(totals.shippingCost)
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-3">
                <dt className="font-bold text-slate-800">مبلغ قابل پرداخت</dt>
                <dd className="text-lg font-extrabold text-primary-700">{formatPrice(totals.total)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
