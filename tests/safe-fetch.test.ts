import { describe, expect, it } from "vitest";
import { isBlockedIp, safeFetchHtml } from "@/lib/server/safe-fetch";

describe("isBlockedIp", () => {
  it.each([
    "0.0.0.0",
    "10.0.0.1",
    "10.255.255.255",
    "100.64.0.1",
    "100.127.255.254",
    "127.0.0.1",
    "127.8.8.8",
    "169.254.169.254",
    "172.16.0.1",
    "172.31.255.255",
    "192.0.0.8",
    "192.0.2.1",
    "192.168.1.1",
    "198.18.0.1",
    "198.51.100.7",
    "203.0.113.9",
    "224.0.0.1",
    "240.0.0.1",
    "255.255.255.255",
  ])("blocks private/reserved IPv4 %s", (ip) => {
    expect(isBlockedIp(ip)).toBe(true);
  });

  it.each(["8.8.8.8", "1.1.1.1", "93.184.216.34", "100.63.255.255", "100.128.0.1", "172.15.255.255", "172.32.0.1"])(
    "allows public IPv4 %s",
    (ip) => {
      expect(isBlockedIp(ip)).toBe(false);
    },
  );

  it.each([
    "::",
    "::1",
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
    "::ffff:169.254.169.254",
    "::ffff:10.0.0.1",
    "fc00::1",
    "fd12:3456::1",
    "fe80::1",
    "ff02::1",
    "2001:db8::1",
    "64:ff9b::7f00:1",
    "100::1",
  ])("blocks reserved IPv6 %s", (ip) => {
    expect(isBlockedIp(ip)).toBe(true);
  });

  it.each(["2606:4700:4700::1111", "2001:4860:4860::8888", "::ffff:8.8.8.8"])(
    "allows public IPv6 %s",
    (ip) => {
      expect(isBlockedIp(ip)).toBe(false);
    },
  );

  it("blocks malformed addresses and hostnames", () => {
    expect(isBlockedIp("not-an-ip")).toBe(true);
    expect(isBlockedIp("999.1.1.1")).toBe(true);
    expect(isBlockedIp("")).toBe(true);
  });
});

describe("safeFetchHtml input validation (no network)", () => {
  it("rejects unsupported schemes and credentials", async () => {
    await expect(safeFetchHtml("file:///etc/passwd")).resolves.toEqual({ ok: false, reason: "SCHEME" });
    await expect(safeFetchHtml("ftp://example.com")).resolves.toEqual({ ok: false, reason: "SCHEME" });
    await expect(safeFetchHtml("http://user:pass@example.com")).resolves.toEqual({ ok: false, reason: "CREDENTIALS" });
    await expect(safeFetchHtml("not a url")).resolves.toEqual({ ok: false, reason: "INVALID_URL" });
  });

  it("rejects non-standard ports", async () => {
    await expect(safeFetchHtml("http://example.com:8080/")).resolves.toEqual({ ok: false, reason: "PORT" });
    await expect(safeFetchHtml("https://example.com:80/")).resolves.toEqual({ ok: false, reason: "PORT" });
  });

  it("rejects local hostnames and private IP literals before connecting", async () => {
    await expect(safeFetchHtml("http://localhost/admin")).resolves.toEqual({ ok: false, reason: "LOCAL_HOST" });
    await expect(safeFetchHtml("http://printer.local/")).resolves.toEqual({ ok: false, reason: "LOCAL_HOST" });
    await expect(safeFetchHtml("http://metadata.google.internal/")).resolves.toEqual({ ok: false, reason: "LOCAL_HOST" });
    await expect(safeFetchHtml("http://127.0.0.1:80/")).resolves.toEqual({ ok: false, reason: "BLOCKED_IP" });
    await expect(safeFetchHtml("http://169.254.169.254/latest/meta-data/")).resolves.toEqual({ ok: false, reason: "BLOCKED_IP" });
    await expect(safeFetchHtml("http://[::1]/")).resolves.toEqual({ ok: false, reason: "BLOCKED_IP" });
    await expect(safeFetchHtml("http://2130706433/")).resolves.toEqual({ ok: false, reason: "BLOCKED_IP" });
  });
});
