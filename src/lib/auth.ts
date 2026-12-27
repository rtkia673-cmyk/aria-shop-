import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { prisma } from "./prisma";

const SESSION_COOKIE = "aria_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // ۷ روز

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("SESSION_SECRET باید در فایل .env تنظیم شده باشد (حداقل ۱۶ کاراکتر)");
  }
  return new TextEncoder().encode(secret);
}

export type SessionPayload = { sub: string; role: Role };

export type SessionUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  createdAt: Date;
};

/** ساخت توکن امضاشده JWT */
async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

/** ایجاد Session امن (کوکی httpOnly) — فقط داخل Server Action / Route Handler */
export async function setSessionCookie(userId: string, role: Role): Promise<void> {
  const token = await createSessionToken({ sub: userId, role });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });
}

/** حذف Session (خروج از حساب) */
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/** بررسی و رمزگشایی توکن — بدون دسترسی به دیتابیس (برای Middleware هم قابل استفاده) */
export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || (payload.role !== "USER" && payload.role !== "ADMIN")) {
      return null;
    }
    return { sub: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}

/**
 * کاربر فعلی بر اساس Session — نقش همیشه از دیتابیس خوانده می‌شود
 * تا اگر نقش کاربر توسط مدیر تغییر کرد، بلافاصله اعمال شود.
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: { id: true, firstName: true, lastName: true, email: true, role: true, createdAt: true },
  });
  return user;
});

/** برای صفحات/Actions نیازمند ورود — در صورت عدم ورود به صفحه ورود هدایت می‌کند */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }
  return user;
}

/** برای بخش مدیریت — فقط کاربر با نقش ADMIN */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login?callbackUrl=/admin");
  }
  if (user.role !== "ADMIN") {
    redirect("/");
  }
  return user;
}
