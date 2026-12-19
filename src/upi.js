export const vpaPattern = /^[\w.-]{2,128}@[a-zA-Z0-9.-]{2,64}$/;
export function upiLink(p) {
  const vpa = p.upi?.trim(),
    payee = p.payee?.trim();
  if (
    !vpaPattern.test(vpa) ||
    !payee ||
    payee.length < 2 ||
    payee.length > 80 ||
    !Number.isInteger(p.fee) ||
    p.fee < 1 ||
    p.fee > 100000
  )
    return "";
  // Keep the original SBI merchant payload byte-for-byte, including its blank amount.
  if (p.merchantQR) {
    const merchant = importUPI(p.merchantQR);
    if (merchant?.upi !== vpa || merchant.payee !== payee) return "";
    const params = new URL(p.merchantQR).searchParams;
    if (
      params.get("cu") !== "INR" ||
      params.get("am") !== "" ||
      !params.get("sign")
    )
      return "";
    return p.merchantQR;
  }
  return (
    "upi://pay?pa=" +
    encodeURIComponent(vpa) +
    "&pn=" +
    encodeURIComponent(payee) +
    "&am=" +
    p.fee.toFixed(2) +
    "&cu=INR&tn=RPI%20TN%20Membership"
  );
}
export function importUPI(raw) {
  try {
    const url = new URL(raw.trim()),
      args = url.searchParams;
    if (
      url.protocol !== "upi:" ||
      url.hostname !== "pay" ||
      url.username ||
      url.password ||
      url.port ||
      args.getAll("pa").length !== 1 ||
      args.getAll("pn").length > 1
    )
      return null;
    const upi = args.get("pa").trim();
    if (!vpaPattern.test(upi)) return null;
    return { upi, payee: (args.get("pn") || "").trim() };
  } catch {
    return null;
  }
}
