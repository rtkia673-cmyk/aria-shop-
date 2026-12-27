import { prisma } from "@/lib/prisma";
import { createProductAction } from "@/actions/admin/products";
import ProductForm from "@/components/admin/ProductForm";

export const metadata = { title: "افزودن محصول" };

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div>
      <h1 className="mb-6 text-xl font-extrabold text-slate-800">افزودن محصول جدید</h1>
      <ProductForm
        action={createProductAction}
        categories={categories}
        initial={{
          title: "",
          slug: "",
          description: "",
          price: "",
          discountPrice: "",
          stock: "",
          categoryId: "",
          image: "",
          isFeatured: false,
        }}
        submitLabel="ذخیره محصول"
      />
    </div>
  );
}
