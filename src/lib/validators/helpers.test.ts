import { describe, expect, it } from "vitest";
import { z } from "zod";
import { fieldErrors, firstIssueMessage, str } from "./helpers";

describe("firstIssueMessage", () => {
  it("returns the first zod issue message", () => {
    const schema = z.object({ name: z.string().min(2, "نام کوتاه است") });
    const result = schema.safeParse({ name: "a" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(firstIssueMessage(result.error)).toBe("نام کوتاه است");
    }
  });

  it("falls back when there are no issues", () => {
    const err = new z.ZodError([]);
    expect(firstIssueMessage(err)).toBe("اطلاعات وارد‌شده معتبر نیست");
  });
});

describe("fieldErrors", () => {
  it("maps first error per top-level field", () => {
    const schema = z.object({
      email: z.string().email("ایمیل نامعتبر"),
      age: z.number().min(18, "سن کم است"),
    });
    const result = schema.safeParse({ email: "bad", age: 10 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrors(result.error)).toEqual({
        email: "ایمیل نامعتبر",
        age: "سن کم است",
      });
    }
  });

  it("keeps only the first issue for a field", () => {
    const schema = z.object({
      password: z.string().min(8, "کوتاه").regex(/[A-Z]/, "حرف بزرگ لازم"),
    });
    const result = schema.safeParse({ password: "abc" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrors(result.error)).toEqual({ password: "کوتاه" });
    }
  });
});

describe("str", () => {
  it("reads string values from FormData", () => {
    const fd = new FormData();
    fd.set("name", "Ali");
    fd.set("age", "20");
    expect(str(fd, "name")).toBe("Ali");
    expect(str(fd, "missing")).toBe("");
  });

  it("returns empty string for non-string/File values", () => {
    const fd = new FormData();
    fd.set("file", new File(["x"], "a.txt"));
    expect(str(fd, "file")).toBe("");
  });
});
