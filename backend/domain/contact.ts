// Keep the national number in storage. Add the country code only for dialing.
export function mobileNumber(input: string): string | null {
  const digits = input
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966))
    .replace(/[\s()-]/g, "")
    .replace(/^\+91/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function listingId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value)
  );
}
