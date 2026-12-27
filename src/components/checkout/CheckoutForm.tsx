"use client";

import { useActionState, useState } from "react";
import { MapPin, Save } from "lucide-react";
import { createOrderAction } from "@/actions/orders";
import SubmitButton from "@/components/ui/SubmitButton";
import type { CheckoutFormState } from "@/types";

export type SavedAddress = {
  id: string;
  title: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  line: string;
};

type FormValues = {
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  address: string;
};

const EMPTY: FormValues = { recipientName: "", phone: "", province: "", city: "", postalCode: "", address: "" };

/** فرم اطلاعات گیرنده و آدرس ارسال + انتخاب آدرس ذخیره‌شده */
export default function CheckoutForm({ addresses }: { addresses: SavedAddress[] }) {
  const [state, formAction] = useActionState<CheckoutFormState, FormData>(createOrderAction, {});
  const [selected, setSelected] = useState<string>(addresses[0]?.id ?? "new");
  const [values, setValues] = useState<FormValues>(
    addresses[0]
      ? {
          recipientName: addresses[0].recipientName,
          phone: addresses[0].phone,
          province: addresses[0].province,
          city: addresses[0].city,
          postalCode: addresses[0].postalCode,
          address: addresses[0].line,
        }
      : EMPTY
  );

  function pickAddress(id: string) {
    setSelected(id);
    if (id === "new") {
      setValues(EMPTY);
      return;
    }
    const address = addresses.find((a) => a.id === id);
    if (address) {
      setValues({
        recipientName: address.recipientName,
        phone: address.phone,
        province: address.province,
        city: address.city,
        postalCode: address.postalCode,
        address: address.line,
      });
    }
  }

  function update<K extends keyof FormValues>(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <form action={formAction} className="card p-6">
      <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
        <MapPin className="h-4 w-4 text-primary-600" />
        اطلاعات گیرنده و آدرس ارسال
      </h2>

      {/* آدرس‌های ذخیره‌شده */}
      {addresses.length > 0 && (
        <div className="mt-4 space-y-2">
          <span className="text-xs font-bold text-slate-500">آدرس‌های ذخیره‌شده</span>
          {addresses.map((address) => (
            <label
              key={address.id}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition ${
                selected === address.id
                  ? "border-primary-500 bg-primary-50/60"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <input
                type="radio"
                name="savedAddress"
                checked={selected === address.id}
                onChange={() => pickAddress(address.id)}
                className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500"
              />
              <span className="min-w-0">
                <span className="block text-sm font-bold text-slate-700">{address.title}</span>
                <span className="mt-0.5 block truncate text-xs text-slate-500">
                  {address.province}، {address.city}، {address.line}
                </span>
              </span>
            </label>
          ))}
          <label
            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${
              selected === "new"
                ? "border-primary-500 bg-primary-50/60"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <input
              type="radio"
              name="savedAddress"
              checked={selected === "new"}
              onChange={() => pickAddress("new")}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500"
            />
            <span className="text-sm font-bold text-slate-700">آدرس جدید</span>
          </label>
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="recipientName" className="label">نام و نام خانوادگی گیرنده</label>
          <input
            id="recipientName"
            name="recipientName"
            required
            value={values.recipientName}
            onChange={(e) => update("recipientName", e.target.value)}
            className="input"
            placeholder="مثال: علی رضایی"
          />
        </div>
        <div>
          <label htmlFor="phone" className="label">شماره موبایل</label>
          <input
            id="phone"
            name="phone"
            dir="ltr"
            required
            value={values.phone}
            onChange={(e) => update("phone", e.target.value)}
            className="input text-start"
            placeholder="09123456789"
          />
        </div>
        <div>
          <label htmlFor="province" className="label">استان</label>
          <input
            id="province"
            name="province"
            required
            value={values.province}
            onChange={(e) => update("province", e.target.value)}
            className="input"
            placeholder="مثال: تهران"
          />
        </div>
        <div>
          <label htmlFor="city" className="label">شهر</label>
          <input
            id="city"
            name="city"
            required
            value={values.city}
            onChange={(e) => update("city", e.target.value)}
            className="input"
            placeholder="مثال: تهران"
          />
        </div>
        <div>
          <label htmlFor="postalCode" className="label">کد پستی</label>
          <input
            id="postalCode"
            name="postalCode"
            dir="ltr"
            required
            inputMode="numeric"
            value={values.postalCode}
            onChange={(e) => update("postalCode", e.target.value)}
            className="input text-start"
            placeholder="۱۰ رقم"
          />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="address" className="label">آدرس کامل</label>
        <textarea
          id="address"
          name="address"
          required
          rows={3}
          value={values.address}
          onChange={(e) => update("address", e.target.value)}
          className="input resize-none"
          placeholder="خیابان، کوچه، پلاک، واحد..."
        />
      </div>

      <div className="mt-4">
        <label htmlFor="note" className="label">توضیحات سفارش (اختیاری)</label>
        <textarea
          id="note"
          name="note"
          rows={2}
          className="input resize-none"
          placeholder="مثال: پس از ساعت ۱۷ تحویل داده شود"
        />
      </div>

      {selected === "new" && (
        <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
          <input
            type="checkbox"
            name="saveAddress"
            className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
          />
          <span className="flex items-center gap-1.5">
            <Save className="h-4 w-4 text-slate-400" />
            این آدرس برای خریدهای بعدی ذخیره شود
          </span>
        </label>
      )}

      {state.error && (
        <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{state.error}</p>
      )}

      <div className="mt-6">
        <SubmitButton pendingText="در حال ثبت سفارش...">ثبت سفارش و پرداخت</SubmitButton>
      </div>
    </form>
  );
}
