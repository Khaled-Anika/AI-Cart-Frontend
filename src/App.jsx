import { useEffect, useState } from "react";

import CartItems from "./components/CartItems.jsx";
import CartSummary from "./components/CartSummary.jsx";

import AddItemForm from "./components/AddItemForm.jsx";

import { addItem, fetchCart, removeItem } from "./api/cartApi.js";

export default function App() {
  const [cart, setCart] = useState({ items: [], totalQty: 0, totalPrice: 0 });
  const [error, setError] = useState("");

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

  async function handleAddItem(payload) {
    setError("");
    try {
      const updated = await addItem(payload);
      setCart(updated);
      return true;
    } catch (e) {
      setError(e.message || "Error");
      return false;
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

      <AddItemForm onAddItem={handleAddItem} setGlobalError={setError} />

      <section className="panel">
        <h2 className="panelTitle">Items</h2>
        <CartItems items={cart.items} onRemove={handleRemove} />
      </section>
    </div>
  );
}

