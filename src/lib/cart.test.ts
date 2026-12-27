import { describe, expect, it } from "vitest";
import { calculateTotals, getEffectivePrice } from "./cart";

describe("getEffectivePrice", () => {
  it("returns original price when no discount", () => {
    expect(getEffectivePrice({ price: 100000, discountPrice: null })).toBe(100000);
  });

  it("returns discount price when valid", () => {
    expect(getEffectivePrice({ price: 100000, discountPrice: 80000 })).toBe(80000);
  });

  it("ignores invalid discount (>= price)", () => {
    expect(getEffectivePrice({ price: 100000, discountPrice: 100000 })).toBe(100000);
    expect(getEffectivePrice({ price: 100000, discountPrice: 120000 })).toBe(100000);
  });
});

describe("calculateTotals", () => {
  it("returns zeros for empty cart", () => {
    expect(calculateTotals([])).toEqual({
      subtotal: 0,
      discount: 0,
      shippingCost: 0,
      total: 0,
    });
  });

  it("calculates subtotal, discount and shipping for payable cart", () => {
    const totals = calculateTotals([
      { product: { price: 200000, discountPrice: 150000 }, quantity: 2 }, // 400k subtotal, 100k discount
      { product: { price: 100000, discountPrice: null }, quantity: 1 }, // 100k
    ]);

    expect(totals.subtotal).toBe(500000);
    expect(totals.discount).toBe(100000);
    // payable 400000 < FREE_SHIPPING_THRESHOLD (5_000_000) => shipping applies
    expect(totals.shippingCost).toBe(49000);
    expect(totals.total).toBe(449000);
  });

  it("makes shipping free when payable reaches free-shipping threshold", () => {
    const totals = calculateTotals([
      { product: { price: 3000000, discountPrice: 2600000 }, quantity: 2 }, // payable 5,200,000
    ]);

    expect(totals.subtotal).toBe(6000000);
    expect(totals.discount).toBe(800000);
    expect(totals.shippingCost).toBe(0);
    expect(totals.total).toBe(5200000);
  });

  it("does not charge shipping when all items are free-priced edge case (payable 0)", () => {
    // Not a real business case, but guards the branch
    const totals = calculateTotals([{ product: { price: 0, discountPrice: null }, quantity: 1 }]);
    expect(totals.shippingCost).toBe(0);
    expect(totals.total).toBe(0);
  });
});
