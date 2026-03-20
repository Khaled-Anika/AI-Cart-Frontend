const toNumber = (v) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : NaN;
};

export function buildAddPayload({ sku, name, price, qty }) {
  return {
    sku: sku.trim(),
    name: name.trim(),
    price: toNumber(price),
    qty: Number(qty),
  };
}

export async function fetchCart() {
  const res = await fetch("/api/cart");
  if (!res.ok) throw new Error("Failed to fetch cart");
  return res.json();
}

export async function addItem(item) {
  const res = await fetch("/api/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });

  if (!res.ok) throw new Error("Failed to add item");
  return res.json();
}

export async function removeItem(sku) {
  const res = await fetch(`/api/cart/items/${encodeURIComponent(sku)}`, { method: "DELETE" });
  if (!res.ok && res.status !== 204) throw new Error("Failed to remove item");
}

