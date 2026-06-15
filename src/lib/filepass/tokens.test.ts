import { describe, expect, it } from "vitest";
import { constantTimeTokenMatch, createDownloadToken, hashDownloadToken } from "./tokens";

describe("download tokens", () => {
  it("creates an opaque token and a sha256 hash", () => {
    const created = createDownloadToken();

    expect(created.token.length).toBeGreaterThan(20);
    expect(created.tokenHash).toHaveLength(64);
    expect(created.tokenHash).toBe(hashDownloadToken(created.token));
  });

  it("compares hashes without accepting different lengths", () => {
    const hash = hashDownloadToken("demo");

    expect(constantTimeTokenMatch(hash, hashDownloadToken("demo"))).toBe(true);
    expect(constantTimeTokenMatch(hash, hashDownloadToken("other"))).toBe(false);
    expect(constantTimeTokenMatch(hash, "short")).toBe(false);
  });
});
