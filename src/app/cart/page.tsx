import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getCartDetails, getEffectivePrice } from "@/lib/cart";
import EmptyState from "@/components/ui/EmptyState";
import CartItems from "@/components/cart/CartItems";
import CartSummary from "@/components/cart/CartSummary";

export const metadata = { title: "سبد خرید" };

export default async function CartPage() {
  const user = await requireUser();
  const { items, totals, itemCount } = await getCartDetails(user.id);

  if (items.length === 0) {
    return (
      <div className="container py-12">
        <EmptyState
          icon={ShoppingCart}
          title="سبد خرید شما خالی است"
          description="از میان هزاران کالای اورجینال، محصولات مورد علاقه‌تان را انتخاب کنید."
        >
          <Link href="/products" className="btn-primary mt-2">
            مشاهده محصولات
          </Link>
        </EmptyState>
      </div>
    );
  }

  const rows = items.map((item) => ({
    id: item.id,
    title: item.product.title,
    slug: item.product.slug,
    image: item.product.image,
    unitPrice: item.product.price,
    effectivePrice: getEffectivePrice(item.product),
    quantity: item.quantity,
    stock: item.product.stock,
  }));

  return (
    <div className="container py-8">
      <h1 className="mb-6 text-xl font-extrabold text-slate-800">سبد خرید</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CartItems items={rows} />
        </div>
        <aside>
          <CartSummary totals={totals} itemCount={itemCount} hasItems />
        </aside>
      </div>
    </div>
  );
}
