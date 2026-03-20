import { useEffect, useMemo, useState } from "react";

const toNumber = (v) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : NaN;
};

function formatMoney(amount) {
  if (!Number.isFinite(amount)) return "$0.00";
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(amount);
}

async function fetchCart() {
  const res = await fetch("/api/cart");
  if (!res.ok) throw new Error("Failed to fetch cart");
  return res.json();
}

async function addItem(item) {
  const res = await fetch("/api/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
  if (!res.ok) throw new Error("Failed to add item");
  return res.json();
}

async function removeItem(sku) {
  const res = await fetch(`/api/cart/items/${encodeURIComponent(sku)}`, { method: "DELETE" });
  if (!res.ok && res.status !== 204) throw new Error("Failed to remove item");
}

export default function App() {
  const [cart, setCart] = useState({ items: [], totalQty: 0, totalPrice: 0 });
  const [error, setError] = useState("");

  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState("");

  const totalItemsText = useMemo(() => `${cart.totalQty} item(s)`, [cart.totalQty]);

  useEffect(() => {
    fetchCart()
      .then(setCart)
      .catch((e) => setError(e.message || "Error"));
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");

    const payload = {
      sku: sku.trim(),
      name: name.trim(),
      price: toNumber(price),
      qty: Number(qty),
    };

    try {
      const updated = await addItem(payload);
      setCart(updated);
      setSku("");
      setName("");
      setPrice("");
      setQty("");
    } catch (e) {
      setError(e.message || "Error");
    }
  }

  async function handleRemove(skuToRemove) {
    setError("");
    try {
      await removeItem(skuToRemove);
      const updated = await fetchCart();
      setCart(updated);
    } catch (e) {
      setError(e.message || "Error");
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: "24px auto", padding: 16, fontFamily: "system-ui" }}>
      <h1 style={{ marginTop: 0 }}>AI Cart Manager</h1>

      <div style={{ marginBottom: 16, padding: 12, border: "1px solid #e5e5e5", borderRadius: 8 }}>
        <div>{totalItemsText}</div>
        <div style={{ fontWeight: 600 }}>Total: {formatMoney(cart.totalPrice)}</div>
      </div>

      {error ? <div style={{ color: "crimson", marginBottom: 16 }}>{error}</div> : null}

      <form onSubmit={handleAdd} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 24 }}>
        <label>
          SKU
          <input value={sku} onChange={(e) => setSku(e.target.value)} required style={{ width: "100%" }} />
        </label>
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} required style={{ width: "100%" }} />
        </label>
        <label>
          Price (USD)
          <input value={price} onChange={(e) => setPrice(e.target.value)} required style={{ width: "100%" }} />
        </label>
        <label>
          Quantity
          <input value={qty} onChange={(e) => setQty(e.target.value)} required style={{ width: "100%" }} />
        </label>
        <div style={{ gridColumn: "1 / -1" }}>
          <button type="submit">Add / Merge</button>
        </div>
      </form>

      <h2>Items</h2>
      {cart.items.length === 0 ? (
        <div style={{ color: "#666" }}>Cart is empty.</div>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {cart.items.map((it) => (
            <div key={it.sku} style={{ border: "1px solid #e5e5e5", borderRadius: 8, padding: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{it.name}</div>
                  <div style={{ color: "#555" }}>SKU: {it.sku}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div>Qty: {it.qty}</div>
                  <div>{formatMoney(it.qty * it.price)}</div>
                </div>
              </div>
              <div style={{ marginTop: 8 }}>
                <button type="button" onClick={() => handleRemove(it.sku)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

