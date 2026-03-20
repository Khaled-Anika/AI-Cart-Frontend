import { useEffect, useState } from "react";

import CartItems from "./components/CartItems.jsx";
import CartSummary from "./components/CartSummary.jsx";

import { addItem, buildAddPayload, fetchCart, removeItem } from "./api/cartApi.js";

export default function App() {
  const [cart, setCart] = useState({ items: [], totalQty: 0, totalPrice: 0 });
  const [error, setError] = useState("");

  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState("");

  async function loadCart() {
    try {
      const next = await fetchCart();
      setCart(next);
    } catch (e) {
      setError(e.message || "Error");
    }
  }

  useEffect(() => {
    loadCart();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");

    const payload = buildAddPayload({ sku, name, price, qty });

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
      await loadCart();
    } catch (e) {
      setError(e.message || "Error");
    }
  }

  return (
    <div className="appShell">
      <header className="appHeader">
        <h1 className="appTitle">AI Cart Manager</h1>
      </header>

      <CartSummary totalQty={cart.totalQty} totalPrice={cart.totalPrice} />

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
        <CartItems items={cart.items} onRemove={handleRemove} />
      </section>
    </div>
  );
}

