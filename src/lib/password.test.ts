import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("password hashing", () => {
  it("hashes and verifies a correct password", async () => {
    const hash = await hashPassword("Pass12345");
    expect(hash).toBeTypeOf("string");
    expect(hash).not.toBe("Pass12345");
    expect(hash.startsWith("$2")).toBe(true); // bcrypt hash

    await expect(verifyPassword("Pass12345", hash)).resolves.toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword("Pass12345");
    await expect(verifyPassword("wrong-pass", hash)).resolves.toBe(false);
  });
});
