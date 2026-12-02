import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Monnify signs the raw request body with HMAC-SHA512 (hex), using your client secret,
 * and sends the result in the `monnify-signature` header.
 */
export function isValidMonnifySignature(rawBody: string, signature: string | null, secret: string) {
  if (!signature) return false;

  const expected = createHmac("sha512", secret).update(rawBody).digest("hex");
  const received = Buffer.from(signature.trim().toLowerCase(), "utf8");
  const wanted = Buffer.from(expected, "utf8");

  return received.length === wanted.length && timingSafeEqual(received, wanted);
}
