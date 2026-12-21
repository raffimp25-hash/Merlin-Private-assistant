import { describe, expect, it } from "vitest";
import { loginHref, safeNextPath } from "@/lib/next-url";

describe("safeNextPath", () => {
  it("accepts internal paths with query and hash", () => {
    expect(safeNextPath("/data/notes/abc?x=1#top")).toBe("/data/notes/abc?x=1#top");
    expect(safeNextPath("/")).toBe("/");
  });

  it("rejects protocol-relative, backslashes, control chars and absolute URLs", () => {
    expect(safeNextPath("//evil.com")).toBe("/");
    expect(safeNextPath("https://evil.com/x")).toBe("/");
    expect(safeNextPath("/\\evil.com")).toBe("/");
    expect(safeNextPath("/a\nb")).toBe("/");
    expect(safeNextPath("javascript:alert(1)")).toBe("/");
    expect(safeNextPath("")).toBe("/");
    expect(safeNextPath(undefined, "/login")).toBe("/login");
  });

  it("normalizes dot segments but stays on the same origin", () => {
    expect(safeNextPath("/a/../b")).toBe("/b");
    expect(safeNextPath("/..//evil.com")).toBe("/");
  });
});

describe("loginHref", () => {
  it("returns bare /login for root or empty", () => {
    expect(loginHref()).toBe("/login");
    expect(loginHref("/")).toBe("/login");
  });

  it("encodes safe internal paths", () => {
    expect(loginHref("/kuis/abc?x=1")).toBe("/login?next=%2Fkuis%2Fabc%3Fx%3D1");
    expect(loginHref("//evil.com")).toBe("/login");
  });
});
