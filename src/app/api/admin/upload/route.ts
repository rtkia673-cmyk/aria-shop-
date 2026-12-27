import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getCurrentUser } from "@/lib/auth";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_SIZE } from "@/lib/constants";

export const runtime = "nodejs";

/**
 * آپلود تصویر محصول — فقط مدیر
 * POST /api/admin/upload  (multipart/form-data, field: "file")
 */
export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "فرم ارسالی معتبر نیست" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "فایلی ارسال نشده است" }, { status: 400 });
  }

  const extension = ALLOWED_IMAGE_TYPES[file.type];
  if (!extension) {
    return NextResponse.json(
      { error: "فرمت فایل باید JPG، PNG یا WebP باشد" },
      { status: 400 }
    );
  }

  if (file.size > MAX_UPLOAD_SIZE) {
    return NextResponse.json(
      { error: "حجم فایل باید کمتر از ۲ مگابایت باشد" },
      { status: 400 }
    );
  }

  const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${extension}`;
  const uploadDir = path.join(process.cwd(), "uploads");

  try {
    await fs.mkdir(uploadDir, { recursive: true });
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(uploadDir, fileName), buffer);
  } catch {
    return NextResponse.json({ error: "ذخیره فایل ناموفق بود" }, { status: 500 });
  }

  // فایل‌های آپلودی از طریق Route Handler سرو می‌شوند تا در حالت Production هم کار کنند
  return NextResponse.json({ url: `/api/files/${fileName}` });
}
