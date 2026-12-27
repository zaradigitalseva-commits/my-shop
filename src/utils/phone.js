export function indianMobileDigits(value) {
  let digits = String(value || "").replace(/\\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
  if (digits.startsWith("91") && digits.length === 12) digits = digits.slice(2);
  return digits.length === 10 ? digits : "";
}

export function normalizePhone(value) {
  const digits = indianMobileDigits(value);
  return digits ? "91" + digits : "";
}
