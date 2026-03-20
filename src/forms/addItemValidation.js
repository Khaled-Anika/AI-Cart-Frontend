export function validateAddPayload({ sku, name, price, qty }) {
  const errors = {};

  if (!sku || typeof sku !== "string" || sku.trim().length === 0) {
    errors.sku = "SKU is required";
  }

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    errors.name = "Name is required";
  }

  if (!Number.isFinite(price) || price <= 0) {
    errors.price = "Price must be a positive number";
  }

  if (!Number.isInteger(qty) || qty < 1) {
    errors.qty = "Quantity must be an integer >= 1";
  }

  return errors;
}

