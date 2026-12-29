/**
 * Seed دیتابیس فروشگاه آریا شاپ
 * ─────────────────────────────
 * ایجاد: حساب مدیر، حساب‌های نمونه، ۶ دسته‌بندی، ۱۵ محصول با تصاویر SVG، آدرس نمونه و ۳ سفارش نمونه
 * اجرا: npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { mkdirSync, writeFileSync } from "fs";
import path from "path";

const prisma = new PrismaClient();

// ─────────────────────────── تولید تصاویر SVG محصولات ───────────────────────────

type SvgSpec = {
  label: string;
  emoji: string;
  colors: [string, string];
};

function productSvg(label: string, spec: SvgSpec): string {
  const [c1, c2] = spec.colors;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="35%" cy="30%" r="65%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <filter id="shadow" x="-10%" y="-10%" width="130%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="12" flood-color="#0f172a" flood-opacity="0.25"/>
    </filter>
  </defs>
  <rect width="800" height="800" rx="48" fill="url(#bg)"/>
  <rect width="800" height="800" rx="48" fill="url(#glow)"/>
  <circle cx="130" cy="150" r="190" fill="#ffffff" opacity="0.08"/>
  <circle cx="700" cy="660" r="240" fill="#ffffff" opacity="0.08"/>
  <circle cx="660" cy="120" r="90" fill="#ffffff" opacity="0.10"/>
  <circle cx="95" cy="640" r="70" fill="#ffffff" opacity="0.10"/>
  <g filter="url(#shadow)">
    <circle cx="400" cy="330" r="170" fill="#ffffff" fill-opacity="0.16"/>
    <circle cx="400" cy="330" r="170" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="2"/>
  </g>
  <text x="400" y="350" font-size="170" text-anchor="middle" dominant-baseline="middle" font-family="Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif">${spec.emoji}</text>
  <text x="400" y="575" font-size="52" font-weight="700" text-anchor="middle" fill="#ffffff" font-family="Vazirmatn, Tahoma, Arial, sans-serif">${label}</text>
  <text x="400" y="635" font-size="28" text-anchor="middle" fill="#ffffff" opacity="0.78" font-family="Vazirmatn, Tahoma, Arial, sans-serif">آریا شاپ</text>
  <rect x="280" y="690" width="240" height="52" rx="26" fill="#ffffff" fill-opacity="0.16"/>
  <text x="400" y="724" font-size="22" font-weight="600" text-anchor="middle" fill="#ffffff" font-family="Vazirmatn, Tahoma, Arial, sans-serif">ARIA SHOP</text>
</svg>`;
}

const INDIGO: [string, string] = ["#6366f1", "#4338ca"];
const BLUE: [string, string] = ["#3b82f6", "#1d4ed8"];
const VIOLET: [string, string] = ["#8b5cf6", "#6d28d9"];
const ROSE: [string, string] = ["#f43f5e", "#be123c"];
const AMBER: [string, string] = ["#f59e0b", "#b45309"];
const EMERALD: [string, string] = ["#10b981", "#047857"];
const SLATE: [string, string] = ["#64748b", "#334155"];
const CYAN: [string, string] = ["#06b6d4", "#0e7490"];

const IMAGES: Record<string, SvgSpec> = {
  "samsung-galaxy-s24": { label: "گلکسی S24", emoji: "📱", colors: ["#6366f1", "#4338ca"] },
  "xiaomi-redmi-note-13-pro": { label: "ردمی نوت 13 پرو", emoji: "📱", colors: ["#3b82f6", "#1d4ed8"] },
  "iphone-15-pro-max": { label: "آیفون 15 پرو مکس", emoji: "📱", colors: ["#64748b", "#334155"] },
  "asus-vivobook-16": { label: "ایسوس VivoBook 16", emoji: "💻", colors: ["#8b5cf6", "#6d28d9"] },
  "lenovo-ideapad-3": { label: "لنوو IdeaPad 3", emoji: "💻", colors: ["#06b6d4", "#0e7490"] },
  "sony-wh-1000xm5": { label: "سونی WH-1000XM5", emoji: "🎧", colors: ["#f43f5e", "#be123c"] },
  "apple-airpods-pro-2": { label: "ایرپاد پرو 2", emoji: "🎧", colors: ["#64748b", "#334155"] },
  "jbl-charge-5": { label: "اسپیکر JBL Charge 5", emoji: "🔊", colors: ["#10b981", "#047857"] },
  "apple-watch-series-9": { label: "اپل واچ سری 9", emoji: "⌚", colors: ["#6366f1", "#4338ca"] },
  "xiaomi-redmi-watch-4": { label: "ردمی واچ 4", emoji: "⌚", colors: ["#f59e0b", "#b45309"] },
  "xiaomi-powerbank-20000": { label: "پاوربانک 20000", emoji: "🔋", colors: ["#10b981", "#047857"] },
  "keychron-r87": { label: "کیبورد Keychron R87", emoji: "⌨️", colors: ["#64748b", "#334155"] },
  "logitech-mx-master-3s": { label: "ماوس MX Master 3S", emoji: "🖱️", colors: ["#3b82f6", "#1d4ed8"] },
  "xiaomi-smart-lamp-rgb": { label: "لامپ هوشمند RGB", emoji: "💡", colors: ["#f59e0b", "#b45309"] },
  "tplink-security-camera": { label: "دوربین Tapo C210", emoji: "📷", colors: ["#8b5cf6", "#6d28d9"] },
};

// دسته‌ها

const categories = [
  { name: "موبایل و تبلت", slug: "mobile-tablet", description: "گوشی‌های موبایل، تبلت و ساعت‌های هوشمند همراه" },
  { name: "لپ‌تاپ و کامپیوتر", slug: "laptop-computer", description: "لپ‌تاپ‌های اداری، گیمینگ و دانشجویی" },
  { name: "هدفون و صدا", slug: "audio", description: "هدفون، هدست و اسپیکرهای بلوتوث" },
  { name: "ساعت هوشمند", slug: "smartwatch", description: "ساعت‌های هوشمند و مچ‌بندهای سلامتی" },
  { name: "لوازم جانبی", slug: "accessories", description: "پاوربانک، کیبورد، ماوس و سایر لوازم جانبی" },
  { name: "خانه هوشمند", slug: "smart-home", description: "لامپ، دوربین و تجهیزات خانه هوشمند" },
];

type SeedProduct = {
  title: string;
  slug: string;
  description: string;
  price: number;
  discountPrice?: number;
  stock: number;
  soldCount: number;
  categorySlug: string;
  isFeatured?: boolean;
};

const products: SeedProduct[] = [
  {
    title: "گوشی موبایل سامسونگ گلکسی S24 — ۲۵۶ گیگابایت",
    slug: "samsung-galaxy-s24",
    description:
      "گلکسی S24 با نمایشگر ۶.۲ اینچی Dynamic AMOLED و نرخ نوسازی ۱۲۰ هرتز، تجربه‌ای روان و درخشان ارائه می‌دهد. دوربین ۵۰ مگاپیکسلی با پردازش هوش مصنوعی، تراشه پرقدرت Exynos 2400 و پشتیبانی از شارژ سریع، آن را به گزینه‌ای ایده‌آل برای کاربران حرفه‌ای تبدیل کرده است. دارای ضمانت اصالت و ۱۸ ماه گارانتی رسمی.",
    price: 42_900_000,
    discountPrice: 39_500_000,
    stock: 15,
    soldCount: 34,
    categorySlug: "mobile-tablet",
    isFeatured: true,
  },
  {
    title: "گوشی موبایل شیائومی ردمی نوت ۱۳ پرو — ۲۵۶ گیگابایت",
    slug: "xiaomi-redmi-note-13-pro",
    description:
      "ردمی نوت ۱۳ پرو با دوربین ۲۰۰ مگاپیکسلی، نمایشگر AMOLED ۶.۶۷ اینچی و باتری ۵۱۰۰ میلی‌آمپر با شارژ سریع ۶۷ وات، یکی از بهترین انتخاب‌ها در بازه میان‌رده است. طراحی شیشه‌ای خوش‌دست و پشتیبانی از NFC از دیگر ویژگی‌های آن است.",
    price: 18_700_000,
    discountPrice: 17_200_000,
    stock: 24,
    soldCount: 51,
    categorySlug: "mobile-tablet",
  },
  {
    title: "گوشی موبایل اپل آیفون ۱۵ پرو مکس — ۲۵۶ گیگابایت",
    slug: "iphone-15-pro-max",
    description:
      "آیفون ۱۵ پرو مکس با بدنه تیتانیوم، تراشه A17 Pro و دوربین تله‌فوتو ۵ برابر، قدرتمندترین آیفون تا امروز است. نمایشگر ۶.۷ اینچی Super Retina XDR و پورت USB-C تجربه‌ای کامل برای کاربران حرفه‌ای فراهم می‌کند.",
    price: 89_000_000,
    stock: 8,
    soldCount: 21,
    categorySlug: "mobile-tablet",
    isFeatured: true,
  },
  {
    title: "لپ‌تاپ ایسوس VivoBook 16 — Core i5 / 16GB / 512GB SSD",
    slug: "asus-vivobook-16",
    description:
      "لپ‌تاپ VivoBook 16 با نمایشگر ۱۶ اینچی WUXGA، پردازنده نسل سیزدهم Core i5 و ۱۶ گیگابایت رم، برای کارهای اداری، برنامه‌نویسی و دانشجویی انتخابی مطمئن است. صفحه‌کلید بک‌لایت و وزن مناسب آن کار با آن را در هر شرایطی راحت می‌کند.",
    price: 38_400_000,
    discountPrice: 35_900_000,
    stock: 10,
    soldCount: 17,
    categorySlug: "laptop-computer",
  },
  {
    title: "لپ‌تاپ لنوو IdeaPad 3 — Ryzen 5 / 8GB / 512GB SSD",
    slug: "lenovo-ideapad-3",
    description:
      "IdeaPad 3 با پردازنده Ryzen 5 و نمایشگر ۱۵.۶ اینچی Full HD، اقتصادی‌ترین انتخاب برای کارهای روزمره و مطالعه است. باتری پرقدرت و بدنه بادوام آن برای استفاده طولانی‌مدت طراحی شده است.",
    price: 29_800_000,
    stock: 12,
    soldCount: 9,
    categorySlug: "laptop-computer",
  },
  {
    title: "هدفون بی‌سیم سونی WH-1000XM5 نویزکنسلینگ",
    slug: "sony-wh-1000xm5",
    description:
      "قدرتمندترین هدفون نویزکنسلینگ بازار با ۳۰ ساعت عمر باتری، کیفیت صدای Hi-Res و حالت مکالمه شفاف. طراحی سبک و بالشتک‌های نرم، پوشیدن طولانی‌مدت را بسیار راحت می‌کند. مناسب سفر، کار و لذت بردن خالص از موسیقی.",
    price: 16_500_000,
    discountPrice: 14_900_000,
    stock: 18,
    soldCount: 63,
    categorySlug: "audio",
    isFeatured: true,
  },
  {
    title: "ایرپاد اپل AirPods Pro 2 با کیس شارژ MagSafe",
    slug: "apple-airpods-pro-2",
    description:
      "AirPods Pro نسل دوم با تراشه H2، حذف نویز فعال تا دو برابر بهتر و حالت شفافیت تطبیقی. ضدآب IPX4 و اتصال بی‌نقص به دستگاه‌های اپل. همراه با کیس شارژ MagSafe و لوکیتور داخلی.",
    price: 12_800_000,
    stock: 30,
    soldCount: 88,
    categorySlug: "audio",
  },
  {
    title: "اسپیکر بلوتوث JBL Charge 5 ضدآب",
    slug: "jbl-charge-5",
    description:
      "اسپیکر Charge 5 با قدرت ۴۰ وات، صدای عمیق با بیس پرقدرت و ۲۰ ساعت پخش موسیقی. ضدآب IP67 برای استفاده کنار استخر و طبیعت. قابلیت پاوربانک داخلی برای شارژ گوشی شما.",
    price: 7_900_000,
    discountPrice: 7_100_000,
    stock: 14,
    soldCount: 40,
    categorySlug: "audio",
  },
  {
    title: "ساعت هوشمند اپل واچ سری ۹ — ۴۵ میلی‌متر",
    slug: "apple-watch-series-9",
    description:
      "اپل واچ سری ۹ با تراشه S9 و قابلیت Double Tap، سریع‌تر و هوشمندتر از همیشه است. سنسورهای قلب، اکسیژن خون و ردیابی خواب، همراه شما برای یک زندگی سالم‌تر. ضدآب و سازگار با آیفون.",
    price: 24_500_000,
    stock: 10,
    soldCount: 26,
    categorySlug: "smartwatch",
    isFeatured: true,
  },
  {
    title: "ساعت هوشمند شیائومی ردمی واچ ۴ لایت",
    slug: "xiaomi-redmi-watch-4",
    description:
      "ردمی واچ ۴ لایت با نمایشگر بزرگ AMOLED ۱.۹۶ اینچی، بیش از ۱۵۰ حالت ورزشی و ۱۸ روز عمر باتری. ردیابی ضربان قلب، اکسیژن خون و خواب با قیمت اقتصادی — بهترین شروع برای دنیای ساعت‌های هوشمند.",
    price: 3_400_000,
    discountPrice: 2_990_000,
    stock: 40,
    soldCount: 95,
    categorySlug: "smartwatch",
  },
  {
    title: "پاوربانک شیائومی ۲۰۰۰۰ میلی‌آمپر — شارژ سریع ۳۳ وات",
    slug: "xiaomi-powerbank-20000",
    description:
      "پاوربانک ۲۰۰۰۰ میلی‌آمپری با خروجی شارژ سریع ۳۳ وات و دو پورت USB-A و یک USB-C. قابلیت شارژ هم‌زمان سه دستگاه و بدنه مقاوم با طراحی ارگونومیک. همراه مطمئن سفرها و روزهای شلوغ.",
    price: 1_850_000,
    stock: 50,
    soldCount: 120,
    categorySlug: "accessories",
  },
  {
    title: "کیبورد مکانیکال کی‌کرون R87 — سوییچ قهوه‌ای",
    slug: "keychron-r87",
    description:
      "کیبورد مکانیکال R87 با سوییچ‌های قهوه‌ای تکتایل، نور پس‌زمینه RGB و بدنه فلزی. اتصال بی‌سیم بلوتوث و سیم‌دار، سازگار با ویندوز و مک. انتخابی محبوب بین برنامه‌نویسان و گیمرها.",
    price: 4_200_000,
    stock: 16,
    soldCount: 31,
    categorySlug: "accessories",
  },
  {
    title: "ماوس بی‌سیم لاجیتک MX Master 3S",
    slug: "logitech-mx-master-3s",
    description:
      "MX Master 3S با سنسور ۸۰۰۰ DPI، کلیک‌های بی‌صدا و اسکرول مگنت‌سریع، محبوب‌ترین ماوس حرفه‌ای دنیا است. عمر باتری ۷۰ روز و قابلیت اتصال هم‌زمان به سه دستگاه. ارگونومی کامل برای ساعت‌ها کار بی‌خستگی.",
    price: 5_400_000,
    discountPrice: 4_980_000,
    stock: 20,
    soldCount: 47,
    categorySlug: "accessories",
    isFeatured: true,
  },
  {
    title: "لامپ هوشمند شیائومی RGB — ۱۶ میلیون رنگ",
    slug: "xiaomi-smart-lamp-rgb",
    description:
      "لامپ هوشمند با ۱۶ میلیون رنگ قابل تنظیم و کنترل از طریق اپلیکیشن Mi Home یا دستیار صوتی. قابلیت سناریو، زمان‌بندی و هماهنگی با موسیقی. سرپیچ استاندارد E27 و مصرف انرژی کم.",
    price: 890_000,
    discountPrice: 750_000,
    stock: 60,
    soldCount: 73,
    categorySlug: "smart-home",
  },
  {
    title: "دوربین امنیتی وای‌فای TP-Link Tapo C210 — چرخش ۳۶۰ درجه",
    slug: "tplink-security-camera",
    description:
      "دوربین امنیتی Tapo C210 با کیفیت ۲K، چرخش افقی ۳۶۰ درجه و دید در شب تا ۹ متر. تشخیص حرکت با اعلان لحظه‌ای و ضبط روی کارت حافظه یا کلود. گفتگوی دوطرفه صوتی برای ارتباط با خانواده.",
    price: 3_900_000,
    stock: 22,
    soldCount: 35,
    categorySlug: "smart-home",
  },
];

// ─────────────────────────── اجرای Seed ───────────────────────────

async function main() {
  console.log("🌱 شروع Seed دیتابیس آریا شاپ...");

  // پوشه تصاویر
  const imageDir = path.join(process.cwd(), "public", "images", "products");
  mkdirSync(imageDir, { recursive: true });

  // حذف داده‌های قبلی (به ترتیب وابستگی)
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.address.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // ساخت تصاویر SVG محصولات
  for (const product of products) {
    const spec = IMAGES[product.slug];
    const svg = productSvg(spec.label, spec);
    writeFileSync(path.join(imageDir, `${product.slug}.svg`), svg, "utf8");
  }
  console.log(`🖼️ ${products.length} تصویر SVG ساخته شد`);

  // کاربران
  const adminPasswordHash = await bcrypt.hash("Admin@1234", 10);
  const userPasswordHash = await bcrypt.hash("User@1234", 10);

  const admin = await prisma.user.create({
    data: {
      firstName: "مدیر",
      lastName: "آریا شاپ",
      email: "admin@ariashop.ir",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.create({
    data: {
      firstName: "سارا",
      lastName: "محمدی",
      email: "user@ariashop.ir",
      passwordHash: userPasswordHash,
      role: "USER",
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      firstName: "رضا",
      lastName: "کریمی",
      email: "reza@ariashop.ir",
      passwordHash: userPasswordHash,
      role: "USER",
    },
  });
  console.log(`👤 ۳ کاربر ساخته شد (مدیر: admin@ariashop.ir)`);

  // دسته‌بندی‌ها
  const categoryMap = new Map<string, string>();
  for (const category of categories) {
    const created = await prisma.category.create({
      data: category,
    });
    categoryMap.set(category.slug, created.id);
  }
  console.log(`🏷️ ${categories.length} دسته‌بندی ساخته شد`);

  // محصولات
  const productMap = new Map<string, { id: string; title: string; image: string; price: number; discountPrice: number | null }>();
  for (const product of products) {
    const categoryId = categoryMap.get(product.categorySlug);
    if (!categoryId) throw new Error(`دسته ${product.categorySlug} یافت نشد`);

    const created = await prisma.product.create({
      data: {
        title: product.title,
        slug: product.slug,
        description: product.description,
        price: product.price,
        discountPrice: product.discountPrice ?? null,
        stock: product.stock,
        soldCount: product.soldCount,
        categoryId,
        image: `/images/products/${product.slug}.svg`,
        isFeatured: product.isFeatured ?? false,
      },
    });
    productMap.set(product.slug, {
      id: created.id,
      title: created.title,
      image: created.image,
      price: created.price,
      discountPrice: created.discountPrice,
    });
  }
  console.log(`📦 ${products.length} محصول ساخته شد`);

  // آدرس ذخیره‌شده مشتری
  await prisma.address.create({
    data: {
      userId: customer.id,
      title: "خانه",
      recipientName: "سارا محمدی",
      phone: "09121234567",
      province: "تهران",
      city: "تهران",
      postalCode: "1234567890",
      line: "خیابان ولیعصر، کوچه یاس، پلاک ۱۲، واحد ۳",
      isDefault: true,
    },
  });

  // سفارش‌های نمونه
  const SHIPPING_COST = 49_000;
  const FREE_THRESHOLD = 5_000_000;

  function computeTotals(items: { price: number; discountPrice: number | null; quantity: number }[]) {
    let subtotal = 0;
    let discount = 0;
    for (const item of items) {
      subtotal += item.price * item.quantity;
      discount += ((item.discountPrice !== null ? item.price - item.discountPrice : 0)) * item.quantity;
    }
    const payable = subtotal - discount;
    const shippingCost = payable >= FREE_THRESHOLD ? 0 : SHIPPING_COST;
    return { subtotal, discount, shippingCost, total: payable + shippingCost };
  }

  const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  // سفارش ۱ — تحویل‌شده
  {
    const items = [
      { slug: "xiaomi-powerbank-20000", quantity: 2 },
      { slug: "xiaomi-smart-lamp-rgb", quantity: 1 },
    ].map((i) => {
      const p = productMap.get(i.slug)!;
      return {
        productId: p.id,
        title: p.title,
        image: p.image,
        price: p.discountPrice ?? p.price,
        quantity: i.quantity,
        base: { price: p.price, discountPrice: p.discountPrice, quantity: i.quantity },
      };
    });
    const totals = computeTotals(items.map((i) => i.base));
    const createdAt = daysAgo(12);
    await prisma.order.create({
      data: {
        userId: customer.id,
        status: "DELIVERED",
        recipientName: "سارا محمدی",
        phone: "09121234567",
        province: "تهران",
        city: "تهران",
        postalCode: "1234567890",
        address: "خیابان ولیعصر، کوچه یاس، پلاک ۱۲، واحد ۳",
        subtotal: totals.subtotal,
        discount: totals.discount,
        shippingCost: totals.shippingCost,
        total: totals.total,
        paidAt: createdAt,
        paymentRef: "MOCK-SEED0001",
        createdAt,
        items: {
          create: items.map(({ base: _base, ...item }) => item),
        },
      },
    });
  }

  // سفارش ۲ — در حال پردازش
  {
    const items = [
      { slug: "sony-wh-1000xm5", quantity: 1 },
    ].map((i) => {
      const p = productMap.get(i.slug)!;
      return {
        productId: p.id,
        title: p.title,
        image: p.image,
        price: p.discountPrice ?? p.price,
        quantity: i.quantity,
        base: { price: p.price, discountPrice: p.discountPrice, quantity: i.quantity },
      };
    });
    const totals = computeTotals(items.map((i) => i.base));
    const createdAt = daysAgo(3);
    await prisma.order.create({
      data: {
        userId: customer.id,
        status: "PROCESSING",
        recipientName: "سارا محمدی",
        phone: "09121234567",
        province: "تهران",
        city: "تهران",
        postalCode: "1234567890",
        address: "خیابان ولیعصر، کوچه یاس، پلاک ۱۲، واحد ۳",
        subtotal: totals.subtotal,
        discount: totals.discount,
        shippingCost: totals.shippingCost,
        total: totals.total,
        paidAt: createdAt,
        paymentRef: "MOCK-SEED0002",
        createdAt,
        items: {
          create: items.map(({ base: _base, ...item }) => item),
        },
      },
    });
  }

  // سفارش ۳ — در انتظار پرداخت
  {
    const items = [
      { slug: "logitech-mx-master-3s", quantity: 1 },
      { slug: "jbl-charge-5", quantity: 1 },
    ].map((i) => {
      const p = productMap.get(i.slug)!;
      return {
        productId: p.id,
        title: p.title,
        image: p.image,
        price: p.discountPrice ?? p.price,
        quantity: i.quantity,
        base: { price: p.price, discountPrice: p.discountPrice, quantity: i.quantity },
      };
    });
    const totals = computeTotals(items.map((i) => i.base));
    const createdAt = daysAgo(1);
    await prisma.order.create({
      data: {
        userId: customer2.id,
        status: "PENDING_PAYMENT",
        recipientName: "رضا کریمی",
        phone: "09351112233",
        province: "اصفهان",
        city: "اصفهان",
        postalCode: "8159887412",
        address: "خیابان چهارباغ بالا، مجتمع نگین، طبقه دوم",
        subtotal: totals.subtotal,
        discount: totals.discount,
        shippingCost: totals.shippingCost,
        total: totals.total,
        createdAt,
        items: {
          create: items.map(({ base: _base, ...item }) => item),
        },
      },
    });
  }
  console.log("🧾 ۳ سفارش نمونه ساخته شد");

  console.log("✅ Seed با موفقیت انجام شد!");
  console.log("   مدیر:  admin@ariashop.ir / Admin@1234");
  console.log("   مشتری: user@ariashop.ir / User@1234");
}

main()
  .catch((error) => {
    console.error("❌ خطا در Seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
