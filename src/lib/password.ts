import "server-only";
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

/** هش کردن رمز عبور با bcrypt */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/** بررسی تطابق رمز عبور با هش ذخیره‌شده */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
