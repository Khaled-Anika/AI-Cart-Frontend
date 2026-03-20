import { formatMoney } from "../utils/formatMoney";

export default function CartItems({ items, onRemove }) {
  if (items.length === 0) {
    return <div className="emptyState">Cart is empty. Add an item above.</div>;
  }

  return (
    <div className="itemsGrid">
      {items.map((it) => (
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
            <button type="button" className="btn btnDanger" onClick={() => onRemove(it.sku)}>
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

