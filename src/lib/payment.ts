import "server-only";

/**
 * لایه انتزاعی درگاه پرداخت
 * ─────────────────────────────
 * فعلاً یک درگاه آزمایشی (Mock) پیاده‌سازی شده است.
 * برای اتصال به درگاه واقعی (زرین‌پال، آیدی‌پی، سامان و ...) کافی است یک
 * پیاده‌سازی دیگر از PaymentGateway بسازید و در تابع getPaymentGateway برگردانید.
 */

export type CreatePaymentResult = {
  /** آدرسی که کاربر باید به آن هدایت شود (صفحه درگاه) */
  redirectUrl: string;
  /** توکن/شناسه پیگیری نزد درگاه */
  authority: string;
};

export type VerifyPaymentResult = {
  success: boolean;
  /** شماره پیگیری تراکنش در صورت موفقیت */
  refId?: string;
  errorCode?: string;
};

export interface PaymentGateway {
  readonly name: string;
  /** آغاز فرآیند پرداخت برای یک سفارش */
  createPayment(
    order: { id: string; total: number },
    callbackUrl: string
  ): Promise<CreatePaymentResult>;
  /** راستی‌آزمایی نتیجه پرداخت */
  verifyPayment(order: { id: string; total: number }, authority: string): Promise<VerifyPaymentResult>;
}

const MOCK_DELAY_MS = 1_000;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** درگاه پرداخت آزمایشی — برای محیط توسعه */
export const mockGateway: PaymentGateway = {
  name: "درگاه پرداخت آزمایشی آریا شاپ",

  async createPayment(order) {
    // در درگاه واقعی اینجا به API بانک متصل می‌شوید و authority می‌گیرید
    return {
      redirectUrl: `/payment/${order.id}`,
      authority: `MOCK-${Date.now().toString(36).toUpperCase()}`,
    };
  },

  async verifyPayment() {
    // شبیه‌سازی زمان پردازش بانک
    await delay(MOCK_DELAY_MS);
    return {
      success: true,
      refId: `MOCK-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    };
  },
};

/** انتخاب درگاه فعال — در آینده بر اساس متغیر محیطی قابل تغییر است */
export function getPaymentGateway(): PaymentGateway {
  return mockGateway;
}
