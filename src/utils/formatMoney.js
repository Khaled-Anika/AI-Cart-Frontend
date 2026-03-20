export function formatMoney(amount) {
  if (!Number.isFinite(amount)) return "$0.00";
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(amount);
}

