import { describe, expect, it } from "vitest";
import { categorySchema, productSchema } from "./product";

describe("productSchema", () => {
  const base = {
    title: "گوشی سامسونگ",
    slug: "samsung-phone",
    description: "این یک توضیح معتبر برای محصول تستی است.",
    price: "1200000",
    discountPrice: "990000",
    stock: "10",
    categoryId: "cat_1",
    image: "/api/files/pic.jpg",
    isFeatured: true,
  };

  it("parses valid product input and coerces numbers", () => {
    const parsed = productSchema.parse(base);
    expect(parsed.price).toBe(1200000);
    expect(parsed.discountPrice).toBe(990000);
    expect(parsed.stock).toBe(10);
    expect(parsed.isFeatured).toBe(true);
  });

  it("allows empty slug and missing discountPrice", () => {
    const parsed = productSchema.parse({ ...base, slug: "", discountPrice: undefined });
    expect(parsed.slug).toBe("");
    expect(parsed.discountPrice).toBeUndefined();
  });

  it("rejects discountPrice >= price", () => {
    const result = productSchema.safeParse({ ...base, discountPrice: "1200000" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("discountPrice"))).toBe(true);
    }
  });

  it("rejects invalid fields", () => {
    expect(productSchema.safeParse({ ...base, title: "ab" }).success).toBe(false);
    expect(productSchema.safeParse({ ...base, slug: "Bad Slug!" }).success).toBe(false);
    expect(productSchema.safeParse({ ...base, description: "short" }).success).toBe(false);
    expect(productSchema.safeParse({ ...base, price: "0" }).success).toBe(false);
    expect(productSchema.safeParse({ ...base, stock: "-1" }).success).toBe(false);
    expect(productSchema.safeParse({ ...base, categoryId: "" }).success).toBe(false);
    expect(productSchema.safeParse({ ...base, image: "   " }).success).toBe(false);
  });
});

describe("categorySchema", () => {
  it("accepts valid category and optional description", () => {
    const parsed = categorySchema.parse({ name: "موبایل", slug: "mobile-phones", description: "توضیح" });
    expect(parsed.name).toBe("موبایل");
  });

  it("rejects invalid slug/name", () => {
    expect(categorySchema.safeParse({ name: "م", slug: "ok" }).success).toBe(false);
    expect(categorySchema.safeParse({ name: "موبایل", slug: "Bad Slug" }).success).toBe(false);
  });
});
