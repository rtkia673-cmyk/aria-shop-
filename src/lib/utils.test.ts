import { describe, expect, it, vi } from "vitest";
import { cn, ensureUniqueSlug, slugify } from "./utils";

describe("cn", () => {
  it("merges class names and ignores falsy values", () => {
    expect(cn("a", false && "b", undefined, "c")).toBe("a c");
  });
});

describe("slugify", () => {
  it("normalizes spaces/underscores and lowercases", () => {
    expect(slugify("  Hello_World  Test  ")).toBe("hello-world-test");
  });

  it("keeps Persian letters and numbers", () => {
    expect(slugify("گوشی سامسونگ S24")).toBe("گوشی-سامسونگ-s24");
  });

  it("removes invalid characters and collapses dashes", () => {
    // '*' is stripped (not turned into a separator) so B and C join
    expect(slugify("A---B***C___D")).toBe("a-bc-d");
  });

  it("returns fallback when slug becomes empty", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.123456789);
    const slug = slugify("$$$");
    expect(slug).toMatch(/^item-[a-z0-9]+$/);
  });
});

describe("ensureUniqueSlug", () => {
  it("returns base when not taken", () => {
    expect(ensureUniqueSlug("phone", ["laptop", "tablet"])).toBe("phone");
  });

  it("appends incrementing suffix when taken", () => {
    expect(ensureUniqueSlug("phone", ["phone", "phone-2", "phone-3"])).toBe("phone-4");
  });
});
