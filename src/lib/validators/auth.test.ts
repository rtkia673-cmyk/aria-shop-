import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "./auth";

describe("registerSchema", () => {
  const valid = {
    firstName: "علی",
    lastName: "محمدی",
    email: "ALI@Example.com",
    password: "password1",
    confirmPassword: "password1",
  };

  it("accepts valid data and normalizes email", () => {
    const parsed = registerSchema.parse(valid);
    expect(parsed.email).toBe("ali@example.com");
    expect(parsed.firstName).toBe("علی");
  });

  it("rejects mismatched passwords", () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: "other" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.join(".") === "confirmPassword")).toBe(true);
    }
  });

  it("rejects weak/short passwords", () => {
    expect(registerSchema.safeParse({ ...valid, password: "short1", confirmPassword: "short1" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, password: "12345678", confirmPassword: "12345678" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, password: "abcdefgh", confirmPassword: "abcdefgh" }).success).toBe(false);
  });

  it("rejects invalid email and short names", () => {
    expect(registerSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, firstName: "a" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, lastName: "b" }).success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts valid login and lowercases email", () => {
    const parsed = loginSchema.parse({ email: "User@MAIL.com", password: "x" });
    expect(parsed.email).toBe("user@mail.com");
  });

  it("rejects invalid email or empty password", () => {
    expect(loginSchema.safeParse({ email: "bad", password: "x" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "a@b.com", password: "" }).success).toBe(false);
  });
});
