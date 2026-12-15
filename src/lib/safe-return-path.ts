/**
 * A "come back here" link only ever points at another page on this
 * site, never at an external host - a single leading slash, no
 * protocol-relative `//`, no backslash (old browsers normalize it to
 * `//`), and no embedded scheme.
 */
export function isSafeReturnPath(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 2000 &&
    value.startsWith("/") && !value.startsWith("//") && !value.includes("\\");
}
