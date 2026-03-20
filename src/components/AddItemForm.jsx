import { useState } from "react";

import { buildAddPayload } from "../api/cartApi.js";
import { validateAddPayload } from "../forms/addItemValidation.js";

export default function AddItemForm({ onAddItem, setGlobalError }) {
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});

  function handleChange(setter) {
    return (e) => {
      setter(e.target.value);
      setFieldErrors({});
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setGlobalError("");
    setFieldErrors({});

    const payload = buildAddPayload({ sku, name, price, qty });
    const errors = validateAddPayload(payload);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setGlobalError(Object.values(errors)[0] || "Please fix the form errors");
      return;
    }

    const ok = await onAddItem(payload);
    if (!ok) return;

    // Reset only after a successful add to keep behavior intuitive.
    setSku("");
    setName("");
    setPrice("");
    setQty("");
    setFieldErrors({});
  }

  return (
    <section className="panel">
      <h2 className="panelTitle">Add Items</h2>
      <form onSubmit={handleSubmit} className="formGrid" noValidate>
        <div className="field">
          <label className="fieldLabel" htmlFor="sku">
            SKU <span className="requiredAsterisk">*</span>
          </label>
          <input
            id="sku"
            className={`input${fieldErrors.sku ? " inputError" : ""}`}
            value={sku}
            onChange={handleChange(setSku)}
            autoComplete="off"
            aria-invalid={Boolean(fieldErrors.sku)}
          />
          {fieldErrors.sku ? <div className="fieldError">{fieldErrors.sku}</div> : null}
        </div>

        <div className="field">
          <label className="fieldLabel" htmlFor="name">
            Name <span className="requiredAsterisk">*</span>
          </label>
          <input
            id="name"
            className={`input${fieldErrors.name ? " inputError" : ""}`}
            value={name}
            onChange={handleChange(setName)}
            autoComplete="off"
            aria-invalid={Boolean(fieldErrors.name)}
          />
          {fieldErrors.name ? <div className="fieldError">{fieldErrors.name}</div> : null}
        </div>

        <div className="field">
          <label className="fieldLabel" htmlFor="price">
            Price (USD) <span className="requiredAsterisk">*</span>
          </label>
          <input
            id="price"
            className={`input${fieldErrors.price ? " inputError" : ""}`}
            value={price}
            onChange={handleChange(setPrice)}
            type="number"
            step="0.01"
            min="0"
            aria-invalid={Boolean(fieldErrors.price)}
          />
          {fieldErrors.price ? <div className="fieldError">{fieldErrors.price}</div> : null}
        </div>

        <div className="field">
          <label className="fieldLabel" htmlFor="qty">
            Quantity <span className="requiredAsterisk">*</span>
          </label>
          <input
            id="qty"
            className={`input${fieldErrors.qty ? " inputError" : ""}`}
            value={qty}
            onChange={handleChange(setQty)}
            type="number"
            step="1"
            min="1"
            aria-invalid={Boolean(fieldErrors.qty)}
          />
          {fieldErrors.qty ? <div className="fieldError">{fieldErrors.qty}</div> : null}
        </div>

        <div className="formActions">
          <button type="submit" className="btn btnPrimary">
            Add / Merge
          </button>
        </div>
      </form>
    </section>
  );
}

