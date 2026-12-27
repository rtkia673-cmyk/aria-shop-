import { z } from "zod";

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(2, "نام باید حداقل ۲ حرف باشد").max(50, "نام حداکثر ۵۰ حرف است"),
    lastName: z
      .string()
      .trim()
      .min(2, "نام خانوادگی باید حداقل ۲ حرف باشد")
      .max(50, "نام خانوادگی حداکثر ۵۰ حرف است"),
    email: z.string().trim().toLowerCase().email("ایمیل معتبر نیست"),
    password: z
      .string()
      .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد")
      .max(72, "رمز عبور حداکثر ۷۲ کاراکتر است")
      .regex(/[A-Za-z]/, "رمز عبور باید شامل حروف انگلیسی باشد")
      .regex(/[0-9]/, "رمز عبور باید شامل عدد باشد"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "تکرار رمز عبور با رمز عبور مطابقت ندارد",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("ایمیل معتبر نیست"),
  password: z.string().min(1, "رمز عبور را وارد کنید"),
});

export type LoginInput = z.infer<typeof loginSchema>;
