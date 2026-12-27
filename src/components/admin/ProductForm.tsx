"use client";

import { useActionState, useState } from "react";
import { ImagePlus, Loader2, Star } from "lucide-react";
import SubmitButton from "@/components/ui/SubmitButton";
import { MAX_UPLOAD_SIZE, ALLOWED_IMAGE_TYPES } from "@/lib/constants";
import type { ProductFormState } from "@/types";

export type ProductFormValues = {
  id?: string;
  title: string;
  slug: string;
  description: string;
  price: string;
  discountPrice: string;
  stock: string;
  categoryId: string;
  image: string;
  isFeatured: boolean;
};

/** فرم افزودن/ویرایش محصول با آپلود تصویر */
export default function ProductForm({
  action,
  categories,
  initial,
  submitLabel,
}: {
  action: (state: ProductFormState, formData: FormData) => Promise<ProductFormState>;
  categories: { id: string; name: string }[];
  initial: ProductFormValues;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState<ProductFormState, FormData>(action, {});
  const [image, setImage] = useState(initial.image);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (!(file.type in ALLOWED_IMAGE_TYPES)) {
      setUploadError("فرمت تصویر باید JPG، PNG یا WebP باشد");
      return;
    }
    if (file.size > MAX_UPLOAD_SIZE) {
      setUploadError("حجم تصویر باید کمتر از ۲ مگابایت باشد");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error ?? "آپلود تصویر ناموفق بود");
      } else {
        setImage(data.url);
      }
    } catch {
      setUploadError("آپلود تصویر ناموفق بود");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-3">
      <input type="hidden" name="image" value={image} />
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      {/* مشخصات */}
      <div className="card space-y-4 p-6 lg:col-span-2">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="title" className="label">عنوان محصول *</label>
            <input id="title" name="title" required defaultValue={initial.title} className="input" placeholder="مثال: گوشی موبایل سامسونگ گلکسی A55" />
            {state.fieldErrors?.title && <p className="form-error">{state.fieldErrors.title}</p>}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="slug" className="label">
              اسلاگ (آدرس) — خالی بگذارید تا از عنوان ساخته شود
            </label>
            <input id="slug" name="slug" dir="ltr" defaultValue={initial.slug} className="input text-start" placeholder="samsung-galaxy-a55" />
            {state.fieldErrors?.slug && <p className="form-error">{state.fieldErrors.slug}</p>}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="description" className="label">توضیحات *</label>
            <textarea
              id="description"
              name="description"
              required
              rows={6}
              defaultValue={initial.description}
              className="input resize-none"
              placeholder="مشخصات و ویژگی‌های محصول را کامل بنویسید..."
            />
            {state.fieldErrors?.description && <p className="form-error">{state.fieldErrors.description}</p>}
          </div>

          <div>
            <label htmlFor="price" className="label">قیمت (تومان) *</label>
            <input id="price" name="price" type="number" min={1} required defaultValue={initial.price} className="input" placeholder="25000000" />
            {state.fieldErrors?.price && <p className="form-error">{state.fieldErrors.price}</p>}
          </div>

          <div>
            <label htmlFor="discountPrice" className="label">قیمت با تخفیف (اختیاری)</label>
            <input
              id="discountPrice"
              name="discountPrice"
              type="number"
              min={0}
              defaultValue={initial.discountPrice}
              className="input"
              placeholder="خالی = بدون تخفیف"
            />
            {state.fieldErrors?.discountPrice && <p className="form-error">{state.fieldErrors.discountPrice}</p>}
          </div>

          <div>
            <label htmlFor="stock" className="label">موجودی انبار *</label>
            <input id="stock" name="stock" type="number" min={0} required defaultValue={initial.stock} className="input" placeholder="20" />
            {state.fieldErrors?.stock && <p className="form-error">{state.fieldErrors.stock}</p>}
          </div>

          <div>
            <label htmlFor="categoryId" className="label">دسته‌بندی *</label>
            <select id="categoryId" name="categoryId" required defaultValue={initial.categoryId} className="input">
              <option value="" disabled>
                انتخاب کنید...
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {state.fieldErrors?.categoryId && <p className="form-error">{state.fieldErrors.categoryId}</p>}
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
          <input
            type="checkbox"
            name="isFeatured"
            defaultChecked={initial.isFeatured}
            className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
          />
          <span className="flex items-center gap-1.5">
            <Star className="h-4 w-4 text-amber-400" />
            نمایش در ویترین صفحه اصلی (ویژه)
          </span>
        </label>
      </div>

      {/* تصویر و ارسال */}
      <div className="space-y-6">
        <div className="card p-6">
          <h3 className="text-sm font-extrabold text-slate-800">تصویر محصول *</h3>

          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="تصویر محصول" className="aspect-square w-full object-cover" />
            ) : (
              <div className="flex aspect-square flex-col items-center justify-center gap-2 text-slate-400">
                <ImagePlus className="h-10 w-10" strokeWidth={1.4} />
                <span className="text-xs">تصویری انتخاب نشده است</span>
              </div>
            )}
          </div>

          <label className="btn-outline mt-4 w-full cursor-pointer">
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                در حال آپلود...
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4" />
                انتخاب تصویر
              </>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onFileChange}
              className="hidden"
              disabled={uploading}
            />
          </label>

          {uploadError && <p className="form-error">{uploadError}</p>}
          {state.fieldErrors?.image && <p className="form-error">{state.fieldErrors.image}</p>}
          <p className="mt-3 text-[11px] leading-5 text-slate-400">
            فرمت‌های JPG، PNG و WebP — حداکثر ۲ مگابایت. تصویر پس از آپلود در سرور ذخیره می‌شود.
          </p>
        </div>

        <div className="card p-6">
          {state.error && (
            <p className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{state.error}</p>
          )}
          <SubmitButton pendingText="در حال ذخیره...">{submitLabel}</SubmitButton>
        </div>
      </div>
    </form>
  );
}
