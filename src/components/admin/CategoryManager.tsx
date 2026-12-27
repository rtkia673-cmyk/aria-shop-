"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Tags, Trash2, X } from "lucide-react";
import {
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
} from "@/actions/admin/categories";
import SubmitButton from "@/components/ui/SubmitButton";
import type { CategoryFormState } from "@/types";

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  productCount: number;
};

/** مدیریت کامل دسته‌بندی‌ها: افزودن، ویرایش (مودال)، حذف */
export default function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [createState, createFormAction] = useActionState<CategoryFormState, FormData>(
    createCategoryAction,
    {}
  );
  const [editState, editFormAction] = useActionState<CategoryFormState, FormData>(
    updateCategoryAction,
    {}
  );
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [pendingDelete, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function onDelete(category: CategoryRow) {
    if (
      !window.confirm(
        `دسته‌بندی «${category.name}» حذف شود؟ (فقط زمانی ممکن است که هیچ محصولی در آن نباشد)`
      )
    ) {
      return;
    }
    setDeleteError(null);
    startDelete(async () => {
      const result = await deleteCategoryAction(category.id);
      if (!result.success) {
        setDeleteError(result.error ?? "حذف دسته‌بندی ناموفق بود");
        return;
      }
      router.refresh();
    });
  }

  function closeEdit() {
    setEditing(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* فرم افزودن */}
      <form action={createFormAction} className="card h-fit p-6">
        <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
          <Plus className="h-4 w-4 text-primary-600" />
          افزودن دسته‌بندی
        </h2>

        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="name" className="label">نام دسته *</label>
            <input id="name" name="name" required className="input" placeholder="مثال: لوازم جانبی" />
            {createState.fieldErrors?.name && <p className="form-error">{createState.fieldErrors.name}</p>}
          </div>
          <div>
            <label htmlFor="slug" className="label">
              اسلاگ — خالی بگذارید تا خودکار ساخته شود
            </label>
            <input id="slug" name="slug" dir="ltr" className="input text-start" placeholder="accessories" />
            {createState.fieldErrors?.slug && <p className="form-error">{createState.fieldErrors.slug}</p>}
          </div>
          <div>
            <label htmlFor="description" className="label">توضیحات (اختیاری)</label>
            <textarea id="description" name="description" rows={3} className="input resize-none" />
          </div>
        </div>

        {createState.error && (
          <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{createState.error}</p>
        )}

        <div className="mt-5">
          <SubmitButton pendingText="در حال ذخیره...">افزودن دسته</SubmitButton>
        </div>
      </form>

      {/* جدول دسته‌ها */}
      <div className="card overflow-hidden lg:col-span-2">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-extrabold text-slate-800">دسته‌بندی‌های ثبت‌شده</h2>
        </div>

        {deleteError && (
          <p className="mx-5 mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{deleteError}</p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px]">
            <thead className="border-b border-slate-100 bg-slate-50/60">
              <tr>
                <th className="table-th">نام</th>
                <th className="table-th">اسلاگ</th>
                <th className="table-th">تعداد محصول</th>
                <th className="table-th text-end">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-sm text-slate-400">
                    هنوز دسته‌بندی‌ای ثبت نشده است.
                  </td>
                </tr>
              )}
              {categories.map((category) => (
                <tr key={category.id} className="transition hover:bg-slate-50/60">
                  <td className="table-td font-bold text-slate-700">{category.name}</td>
                  <td dir="ltr" className="table-td text-start text-slate-500">
                    /{category.slug}
                  </td>
                  <td className="table-td">
                    <span className="badge bg-primary-50 text-primary-700">
                      {category.productCount.toLocaleString("fa-IR")} محصول
                    </span>
                  </td>
                  <td className="table-td">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(category)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-primary-50 hover:text-primary-700"
                        title="ویرایش"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(category)}
                        disabled={pendingDelete}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-50 disabled:opacity-50"
                        title="حذف"
                      >
                        {pendingDelete ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* مودال ویرایش */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <form action={editFormAction} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-fade-up">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
                <Tags className="h-4 w-4 text-primary-600" />
                ویرایش دسته‌بندی
              </h3>
              <button
                type="button"
                onClick={closeEdit}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <input type="hidden" name="id" value={editing.id} />

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="edit-name" className="label">نام دسته *</label>
                <input id="edit-name" name="name" required defaultValue={editing.name} className="input" />
                {editState.fieldErrors?.name && <p className="form-error">{editState.fieldErrors.name}</p>}
              </div>
              <div>
                <label htmlFor="edit-slug" className="label">اسلاگ</label>
                <input id="edit-slug" name="slug" dir="ltr" defaultValue={editing.slug} className="input text-start" />
                {editState.fieldErrors?.slug && <p className="form-error">{editState.fieldErrors.slug}</p>}
              </div>
              <div>
                <label htmlFor="edit-description" className="label">توضیحات</label>
                <textarea
                  id="edit-description"
                  name="description"
                  rows={3}
                  defaultValue={editing.description ?? ""}
                  className="input resize-none"
                />
              </div>
            </div>

            {editState.error && (
              <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{editState.error}</p>
            )}

            <div className="mt-5 flex gap-2.5">
              <SubmitButton className="btn-primary flex-1" pendingText="در حال ذخیره...">
                ذخیره تغییرات
              </SubmitButton>
              <button type="button" onClick={closeEdit} className="btn-outline flex-1">
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
