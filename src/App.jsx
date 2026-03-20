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
    <div className="appShell">
      <header className="appHeader">
        <h1 className="appTitle">AI Cart Manager</h1>
      </header>

      <section className="summaryCard" aria-label="Cart summary">
        <div className="summaryLine">{totalItemsText}</div>
        <div className="summaryTotal">
          <span className="summaryTotalLabel">Total:</span>
          <span className="summaryTotalValue">{formatMoney(cart.totalPrice)}</span>
        </div>
      </section>

      {error ? (
        <div className="errorBanner" role="alert" aria-live="polite">
          {error}
        </div>
      ) : null}

      <section className="panel">
        <h2 className="panelTitle">Add Items</h2>
        <form onSubmit={handleAdd} className="formGrid">
          <div className="field">
            <label className="fieldLabel" htmlFor="sku">
              SKU
            </label>
            <input
              id="sku"
              className="input"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              required
              autoComplete="off"
            />
          </div>
          <div className="field">
            <label className="fieldLabel" htmlFor="name">
              Name
            </label>
            <input
              id="name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="off"
            />
          </div>
          <div className="field">
            <label className="fieldLabel" htmlFor="price">
              Price (USD)
            </label>
            <input
              id="price"
              className="input"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              type="number"
              step="0.01"
              min="0"
            />
          </div>
          <div className="field">
            <label className="fieldLabel" htmlFor="qty">
              Quantity
            </label>
            <input
              id="qty"
              className="input"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              required
              type="number"
              step="1"
              min="1"
            />
          </div>
          <div className="formActions">
            <button type="submit" className="btn btnPrimary">
              Add / Merge
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <h2 className="panelTitle">Items</h2>
      {cart.items.length === 0 ? (
        <div className="emptyState">Cart is empty. Add an item above.</div>
      ) : (
        <div className="itemsGrid">
          {cart.items.map((it) => (
            <div key={it.sku} className="itemCard">
              <div className="itemTop">
                <div>
                  <div className="itemName">{it.name}</div>
                  <div className="itemSku">SKU: {it.sku}</div>
                </div>
                <div className="itemRight">
                  <div className="itemQty">Qty: {it.qty}</div>
                  <div className="itemLineTotal">{formatMoney(it.qty * it.price)}</div>
                </div>
              </div>
              <div className="itemActions">
                <button type="button" className="btn btnDanger" onClick={() => handleRemove(it.sku)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      </section>
    </div>
  );
}

