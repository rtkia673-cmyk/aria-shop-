import { afterEach, describe, expect, it, vi } from "vitest";
import { getPaymentGateway, mockGateway } from "./payment";

describe("mock payment gateway", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("exposes gateway name and factory returns mock gateway", () => {
    expect(mockGateway.name).toContain("آزمایشی");
    expect(getPaymentGateway()).toBe(mockGateway);
  });

  it("creates a payment with redirect url and authority", async () => {
    vi.spyOn(Date, "now").mockReturnValue(1_700_000_000_000);
    const result = await mockGateway.createPayment({ id: "order_123", total: 250000 }, "http://localhost/cb");

    expect(result.redirectUrl).toBe("/payment/order_123");
    expect(result.authority).toMatch(/^MOCK-/);
  });

  it("verifies payment successfully and returns refId", async () => {
    vi.useFakeTimers();
    const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.123456789);

    const promise = mockGateway.verifyPayment({ id: "order_123", total: 250000 }, "MOCK-AUTH");
    await vi.advanceTimersByTimeAsync(1000);
    const result = await promise;

    expect(result.success).toBe(true);
    expect(result.refId).toMatch(/^MOCK-/);
    expect(randomSpy).toHaveBeenCalled();
  });
});
