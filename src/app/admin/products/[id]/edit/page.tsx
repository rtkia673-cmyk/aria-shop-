import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateProductAction } from "@/actions/admin/products";
import ProductForm from "@/components/admin/ProductForm";

export const metadata = { title: "ویرایش محصول" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!product) notFound();

  return (
    <div>
      <h1 className="mb-6 text-xl font-extrabold text-slate-800">
        ویرایش: <span className="text-primary-700">{product.title}</span>
      </h1>
      <ProductForm
        action={updateProductAction}
        categories={categories}
        initial={{
          id: product.id,
          title: product.title,
          slug: product.slug,
          description: product.description,
          price: String(product.price),
          discountPrice: product.discountPrice === null ? "" : String(product.discountPrice),
          stock: String(product.stock),
          categoryId: product.categoryId,
          image: product.image,
          isFeatured: product.isFeatured,
        }}
        submitLabel="ذخیره تغییرات"
      />
    </div>
  );
}
