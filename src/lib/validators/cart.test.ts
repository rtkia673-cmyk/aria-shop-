import { describe, expect, it } from "vitest";
import { addToCartSchema, updateCartItemSchema } from "./cart";

describe("addToCartSchema", () => {
  it("parses valid input with defaults", () => {
    expect(addToCartSchema.parse({ productId: "p1" })).toEqual({ productId: "p1", quantity: 1 });
  });

  it("coerces quantity and enforces bounds", () => {
    expect(addToCartSchema.parse({ productId: "p1", quantity: "3" }).quantity).toBe(3);
    expect(addToCartSchema.safeParse({ productId: "p1", quantity: 0 }).success).toBe(false);
    expect(addToCartSchema.safeParse({ productId: "p1", quantity: 100 }).success).toBe(false);
  });

  it("requires productId", () => {
    expect(addToCartSchema.safeParse({ productId: "", quantity: 1 }).success).toBe(false);
  });
});

describe("updateCartItemSchema", () => {
  it("accepts valid update", () => {
    expect(updateCartItemSchema.parse({ itemId: "i1", quantity: 2 })).toEqual({ itemId: "i1", quantity: 2 });
  });

  it("rejects invalid quantity/itemId", () => {
    expect(updateCartItemSchema.safeParse({ itemId: "", quantity: 1 }).success).toBe(false);
    expect(updateCartItemSchema.safeParse({ itemId: "i1", quantity: 0 }).success).toBe(false);
  });
});
