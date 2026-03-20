import { formatMoney } from "../utils/formatMoney";

export default function CartSummary({ totalQty, totalPrice }) {
  const totalItemsText = `${totalQty} item(s)`;
  return (
    <section className="summaryCard" aria-label="Cart summary">
      <div className="summaryLine">{totalItemsText}</div>
      <div className="summaryTotal">
        <span className="summaryTotalLabel">Total:</span>
        <span className="summaryTotalValue">{formatMoney(totalPrice)}</span>
      </div>
    </section>
  );
}

