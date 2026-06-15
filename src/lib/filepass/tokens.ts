import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export type DownloadToken = {
  token: string;
  tokenHash: string;
};

export function createDownloadToken(): DownloadToken {
  const token = randomBytes(32).toString("base64url");

  return {
    token,
    tokenHash: hashDownloadToken(token)
  };
}

export function hashDownloadToken(token: string) {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function constantTimeTokenMatch(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}
