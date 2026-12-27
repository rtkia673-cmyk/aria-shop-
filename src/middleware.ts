import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "aria_session";

const AUTH_REQUIRED_PREFIXES = ["/cart", "/checkout", "/payment", "/orders", "/admin"];
const AUTH_PAGES = ["/auth/login", "/auth/register"];

type SessionInfo = { userId: string; role: string };

async function getSession(request: NextRequest): Promise<SessionInfo | null> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const secret = process.env.SESSION_SECRET;
  if (!token || !secret) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    return {
      userId: (payload.sub as string) ?? "",
      role: (payload.role as string) ?? "USER",
    };
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await getSession(request);

  // کاربر واردشده اجازه دیدن صفحه‌های ورود/ثبت‌نام را ندارد
  if (AUTH_PAGES.includes(pathname)) {
    if (session) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  const needsAuth = AUTH_REQUIRED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (!needsAuth) {
    return NextResponse.next();
  }

  if (!session) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  // دسترسی به پنل مدیریت فقط برای مدیر
  if (pathname.startsWith("/admin") && session.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images|fonts|uploads).*)"],
};
