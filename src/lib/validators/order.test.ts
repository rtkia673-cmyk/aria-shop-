import { describe, expect, it } from "vitest";
import { checkoutSchema, orderStatusSchema } from "./order";

describe("checkoutSchema", () => {
  const base = {
    recipientName: "علی محمدی",
    phone: "09123456789",
    province: "تهران",
    city: "تهران",
    postalCode: "1234567890",
    address: "خیابان مثال، کوچه اول، پلاک ۱۲",
    note: "لطفا عصر تماس بگیرید",
    saveAddress: true,
  };

  it("accepts valid checkout data", () => {
    const parsed = checkoutSchema.parse(base);
    expect(parsed.phone).toBe("09123456789");
    expect(parsed.saveAddress).toBe(true);
  });

  it("defaults saveAddress to false when omitted", () => {
    const { saveAddress: _saveAddress, ...rest } = base;
    void _saveAddress;
    const parsed = checkoutSchema.parse(rest);
    expect(parsed.saveAddress).toBe(false);
  });

  it("rejects invalid phone/postalCode and short fields", () => {
    expect(checkoutSchema.safeParse({ ...base, phone: "12345" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...base, phone: "9123456789" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...base, postalCode: "123" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...base, recipientName: "ab" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...base, address: "کوتاه" }).success).toBe(false);
  });

  it("rejects too-long note", () => {
    expect(checkoutSchema.safeParse({ ...base, note: "a".repeat(501) }).success).toBe(false);
  });
});

describe("orderStatusSchema", () => {
  it("accepts known statuses", () => {
    for (const status of ["PENDING_PAYMENT", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]) {
      expect(orderStatusSchema.parse({ status }).status).toBe(status);
    }
  });

  it("rejects unknown status", () => {
    const result = orderStatusSchema.safeParse({ status: "UNKNOWN" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("وضعیت انتخاب‌شده معتبر نیست");
    }
  });
});
