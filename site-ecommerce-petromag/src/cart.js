const { db, getSettings } = require('./db');

const variantStmt = db.prepare(`
  SELECT v.*, p.name, p.slug, p.grade, p.image, p.active, c.slug AS cat_slug
  FROM variants v JOIN products p ON p.id = v.product_id JOIN categories c ON c.id = p.category_id
  WHERE v.id = ?`);

function getCart(sess) {
  if (!Array.isArray(sess.cart)) sess.cart = [];
  return sess.cart;
}

function shippingFor(city, subtotal, settings = getSettings()) {
  if (subtotal <= 0) return 0;
  const free = Number(settings.free_shipping_from || 0);
  if (free > 0 && subtotal >= free) return 0;
  if (!city) return Number(settings.shipping_casa || 0);
  return /^casablanca$/i.test(city) ? Number(settings.shipping_casa || 0) : Number(settings.shipping_other || 0);
}

function cartSummary(sess, city) {
  const raw = Array.isArray(sess?.cart) ? sess.cart : [];
  const items = [];
  for (const line of raw) {
    const v = variantStmt.get(line.variantId);
    if (!v || !v.active) continue;
    const qty = Math.max(1, Math.min(999, parseInt(line.qty, 10) || 1));
    items.push({
      variantId: v.id, productId: v.product_id, name: v.name, slug: v.slug, grade: v.grade, catSlug: v.cat_slug,
      image: v.image, label: v.label, sku: v.sku, price: v.price, stock: v.stock, qty, total: v.price * qty,
    });
  }
  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const settings = getSettings();
  const shipping = shippingFor(city, subtotal, settings);
  const freeFrom = Number(settings.free_shipping_from || 0);
  return { items, subtotal, count, shipping, total: subtotal + shipping, freeFrom, remainingForFree: freeFrom > 0 ? Math.max(0, freeFrom - subtotal) : 0 };
}

module.exports = { getCart, cartSummary, shippingFor };
