/**
 * Exact money helpers for comparing amounts without floats.
 * The API sends money as strings with up to 2 decimals ("2875.00"); we compare whole cents
 * as BigInt so values never pass through floating point.
 */

const AMOUNT_RE = /^\d+(\.\d{1,2})?$/;

/** True for "2875", "2875.5", "2875.00" (no sign, at most 2 decimals). */
export function isAmountString(value: string): boolean {
  return AMOUNT_RE.test(value.trim());
}

/** "2875.50" → 287550n. Returns null when the string is not a plain amount. */
export function toCents(value: string | null | undefined): bigint | null {
  if (value === null || value === undefined) return null;
  const v = value.trim();
  if (!AMOUNT_RE.test(v)) return null;
  const [whole, frac = ""] = v.split(".");
  return BigInt(whole) * BigInt(100) + BigInt((frac + "00").slice(0, 2));
}

/** 287550n → "2875.50" (always 2 decimals, the format the API expects). */
export function fromCents(cents: bigint): string {
  const negative = cents < BigInt(0);
  const abs = negative ? -cents : cents;
  const whole = abs / BigInt(100);
  const frac = (abs % BigInt(100)).toString().padStart(2, "0");
  return `${negative ? "-" : ""}${whole.toString()}.${frac}`;
}

/** Normalise "2875.5" → "2875.50". Returns the input unchanged when it is not a plain amount. */
export function toAmountString(value: string): string {
  const c = toCents(value);
  return c === null ? value.trim() : fromCents(c);
}

/** True when the amount is greater than zero. */
export function isPositiveAmount(value: string | null | undefined): boolean {
  const c = toCents(value);
  return c !== null && c > BigInt(0);
}
