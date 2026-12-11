const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const { db, getSettings, setSetting, DATA_DIR } = require('../db');
const { sendMail } = require('../mail');
const { STATUSES, PAYMENT_METHODS, money, slugify, parseJSON, escapeHtml } = require('../helpers');

const router = express.Router();

const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, Date.now() + '-' + crypto.randomBytes(4).toString('hex') + path.extname(file.originalname).toLowerCase()),
  }),
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp)$/.test(file.mimetype)),
});

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

router.use((req, res, next) => { res.locals.path = req.path; res.locals.admin = req.session.admin || null; res.locals.STATUSES = STATUSES; next(); });

// ---------- Authentification ----------
router.get('/login', (req, res) => {
  if (req.session.admin) return res.redirect('/admin');
  res.render('admin/login', { title: 'Connexion', error: null, email: '' });
});
router.post('/login', loginLimiter, (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const a = db.prepare('SELECT * FROM admins WHERE email = ?').get(email);
  if (!a || !bcrypt.compareSync(String(req.body.password || ''), a.password_hash)) {
    return res.status(401).render('admin/login', { title: 'Connexion', error: 'Identifiants incorrects.', email });
  }
  req.session.regenerate(err => {
    if (err) return res.redirect('/admin/login');
    req.session.admin = { id: a.id, email: a.email, name: a.name };
    res.redirect('/admin');
  });
});
router.post('/logout', (req, res) => req.session.destroy(() => res.redirect('/admin/login')));

router.use((req, res, next) => (req.session.admin ? next() : res.redirect('/admin/login')));
router.use((req, res, next) => {
  res.locals.unread = db.prepare('SELECT COUNT(*) c FROM messages WHERE read = 0').get().c;
  res.locals.newOrders = db.prepare("SELECT COUNT(*) c FROM orders WHERE status = 'nouvelle'").get().c;
  next();
});

// ---------- Tableau de bord ----------
router.get('/', (req, res) => {
  const stats = {
    today: db.prepare("SELECT COUNT(*) n, COALESCE(SUM(total),0) s FROM orders WHERE status != 'annulee' AND date(created_at) = date('now')").get(),
    month: db.prepare("SELECT COUNT(*) n, COALESCE(SUM(total),0) s FROM orders WHERE status != 'annulee' AND strftime('%Y-%m', created_at) = strftime('%Y-%m','now')").get(),
    all: db.prepare("SELECT COUNT(*) n, COALESCE(SUM(total),0) s FROM orders WHERE status != 'annulee'").get(),
    pending: db.prepare("SELECT COUNT(*) n FROM orders WHERE status IN ('nouvelle','confirmee','preparation')").get().n,
  };
  const days = db.prepare(`SELECT date(created_at) d, COUNT(*) n, SUM(total) s FROM orders
    WHERE status != 'annulee' AND created_at >= date('now','-13 days') GROUP BY d ORDER BY d`).all();
  const chart = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400e3).toISOString().slice(0, 10);
    const row = days.find(r => r.d === d);
    chart.push({ d, n: row?.n || 0, s: row?.s || 0 });
  }
  const recent = db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 8').all();
  const lowStock = db.prepare(`SELECT v.*, p.name, p.id pid FROM variants v JOIN products p ON p.id = v.product_id WHERE p.active = 1 AND v.stock <= 10 ORDER BY v.stock LIMIT 10`).all();
  const top = db.prepare(`SELECT name, variant_label, SUM(quantity) q, SUM(line_total) s FROM order_items oi JOIN orders o ON o.id = oi.order_id
    WHERE o.status != 'annulee' GROUP BY name, variant_label ORDER BY q DESC LIMIT 5`).all();
  res.render('admin/dashboard', { title: 'Tableau de bord', stats, chart, recent, lowStock, top });
});

// ---------- Commandes ----------
router.get('/commandes', (req, res) => {
  const status = STATUSES[req.query.statut] ? req.query.statut : '';
  const q = String(req.query.q || '').trim();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const per = 25;
  const where = [], params = {};
  if (status) { where.push('status = @status'); params.status = status; }
  if (q) { where.push('(number LIKE @q OR first_name LIKE @q OR last_name LIKE @q OR phone LIKE @q OR company LIKE @q OR city LIKE @q)'); params.q = `%${q}%`; }
  const w = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const total = db.prepare(`SELECT COUNT(*) c FROM orders ${w}`).get(params).c;
  const orders = db.prepare(`SELECT o.*, (SELECT SUM(quantity) FROM order_items WHERE order_id = o.id) items FROM orders o ${w} ORDER BY id DESC LIMIT ${per} OFFSET ${(page - 1) * per}`).all(params);
  const counts = Object.fromEntries(db.prepare('SELECT status, COUNT(*) c FROM orders GROUP BY status').all().map(r => [r.status, r.c]));
  res.render('admin/orders', { title: 'Commandes', orders, status, q, page, pages: Math.ceil(total / per) || 1, total, counts });
});

router.get('/commandes/export.csv', (req, res) => {
  const rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  const cols = ['number', 'created_at', 'status', 'customer_type', 'company', 'ice', 'first_name', 'last_name', 'phone', 'email', 'city', 'address', 'payment_method', 'subtotal', 'shipping', 'total'];
  const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '﻿' + cols.join(';') + '\n' + rows.map(r => cols.map(c => esc(r[c])).join(';')).join('\n');
  res.set('Content-Disposition', `attachment; filename="commandes-${new Date().toISOString().slice(0, 10)}.csv"`).type('text/csv').send(csv);
});

function loadOrder(id) {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!order) return null;
  return { order, items: db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id), history: db.prepare('SELECT * FROM order_history WHERE order_id = ? ORDER BY id DESC').all(id) };
}

router.get('/commandes/:id', (req, res, next) => {
  const data = loadOrder(req.params.id);
  if (!data) return next();
  res.render('admin/order', { title: 'Commande ' + data.order.number, ...data, payments: PAYMENT_METHODS });
});

router.get('/commandes/:id/facture', (req, res, next) => {
  const data = loadOrder(req.params.id);
  if (!data) return next();
  res.render('admin/invoice', { ...data, payments: PAYMENT_METHODS, settings: getSettings(), doc: req.query.doc === 'bl' ? 'Bon de livraison' : 'Facture' });
});

router.post('/commandes/:id/statut', (req, res) => {
  const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  const status = req.body.status;
  if (!o || !STATUSES[status]) return res.redirect('/admin/commandes');
  const note = String(req.body.note || '').trim().slice(0, 300);
  db.transaction(() => {
    // Remise en stock si annulation, retrait si réactivation
    if (status === 'annulee' && o.status !== 'annulee') {
      db.prepare('UPDATE variants SET stock = stock + (SELECT quantity FROM order_items WHERE order_id = ? AND variant_id = variants.id) WHERE id IN (SELECT variant_id FROM order_items WHERE order_id = ?)').run(o.id, o.id);
    } else if (o.status === 'annulee' && status !== 'annulee') {
      db.prepare('UPDATE variants SET stock = stock - (SELECT quantity FROM order_items WHERE order_id = ? AND variant_id = variants.id) WHERE id IN (SELECT variant_id FROM order_items WHERE order_id = ?)').run(o.id, o.id);
    }
    db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, o.id);
    db.prepare('INSERT INTO order_history (order_id,status,note) VALUES (?,?,?)').run(o.id, status, note || null);
  })();
  if (o.email && req.body.notify && status !== o.status) {
    const s = getSettings();
    sendMail({ to: o.email, subject: `Commande ${o.number} : ${STATUSES[status].label}`, html:
      `<div style="font-family:Arial"><p>Bonjour ${escapeHtml(o.first_name)},</p><p>Le statut de votre commande <b>${o.number}</b> est maintenant : <b>${STATUSES[status].label}</b>.</p>${note ? `<p>${escapeHtml(note)}</p>` : ''}<p>— ${s.shop_name} · ${s.phone}</p></div>` });
  }
  req.flash('success', `Statut mis à jour : ${STATUSES[status].label}`);
  res.redirect('/admin/commandes/' + o.id);
});

router.post('/commandes/:id/notes', (req, res) => {
  db.prepare("UPDATE orders SET admin_notes = ?, updated_at = datetime('now') WHERE id = ?").run(String(req.body.admin_notes || '').slice(0, 2000), req.params.id);
  req.flash('success', 'Note enregistrée.');
  res.redirect('/admin/commandes/' + req.params.id);
});

// ---------- Produits ----------
router.get('/produits', (req, res) => {
  const cat = parseInt(req.query.cat, 10) || 0;
  const q = String(req.query.q || '').trim();
  const where = [], params = {};
  if (cat) { where.push('p.category_id = @cat'); params.cat = cat; }
  if (q) { where.push('(p.name LIKE @q OR p.grade LIKE @q)'); params.q = `%${q}%`; }
  const products = db.prepare(`SELECT p.*, c.name cat_name,
      (SELECT MIN(price) FROM variants WHERE product_id = p.id) min_price,
      (SELECT MAX(price) FROM variants WHERE product_id = p.id) max_price,
      (SELECT SUM(stock) FROM variants WHERE product_id = p.id) stock,
      (SELECT MIN(stock) FROM variants WHERE product_id = p.id) min_stock,
      (SELECT COUNT(*) FROM variants WHERE product_id = p.id) nb
    FROM products p JOIN categories c ON c.id = p.category_id ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY c.position, p.name`).all(params);
  res.render('admin/products', { title: 'Produits', products, categories: db.prepare('SELECT * FROM categories ORDER BY position').all(), cat, q });
});

router.get('/produits/nouveau', (req, res) => {
  res.render('admin/product-form', { title: 'Nouveau produit', product: { active: 1, specs: '[]', features: '[]' }, variants: [{ label: '1L', price: '', stock: 0 }], categories: db.prepare('SELECT * FROM categories ORDER BY position').all() });
});

router.get('/produits/:id', (req, res, next) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return next();
  res.render('admin/product-form', { title: product.name, product, variants: db.prepare('SELECT * FROM variants WHERE product_id = ? ORDER BY position').all(product.id), categories: db.prepare('SELECT * FROM categories ORDER BY position').all() });
});

const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
const arr = v => (Array.isArray(v) ? v : v === undefined ? [] : [v]);

router.post('/produits/enregistrer', upload.single('image'), (req, res) => {
  const b = req.body;
  if (b._csrf !== req.session.csrf) return res.status(403).send('Jeton invalide');
  const id = parseInt(b.id, 10) || null;
  const name = String(b.name || '').trim();
  if (!name) { req.flash('error', 'Le nom du produit est requis.'); return res.redirect(id ? '/admin/produits/' + id : '/admin/produits/nouveau'); }
  let slug = slugify(b.slug || name);
  const clash = db.prepare('SELECT id FROM products WHERE slug = ? AND id != ?').get(slug, id || 0);
  if (clash) slug += '-' + Date.now().toString(36).slice(-4);

  const data = {
    category_id: parseInt(b.category_id, 10), slug, name, grade: b.grade || null, short_desc: b.short_desc || null, description: b.description || null,
    specs: JSON.stringify(lines(b.specs)), features: JSON.stringify(lines(b.features)), usage: b.usage || null, base_type: b.base_type || null,
    featured: b.featured ? 1 : 0, active: b.active ? 1 : 0,
  };
  let pid = id;
  db.transaction(() => {
    if (id) {
      const old = db.prepare('SELECT image FROM products WHERE id = ?').get(id);
      let image = old?.image || null;
      if (req.file) image = '/uploads/' + req.file.filename;
      if (b.remove_image) image = null;
      db.prepare(`UPDATE products SET category_id=@category_id, slug=@slug, name=@name, grade=@grade, short_desc=@short_desc, description=@description,
        specs=@specs, features=@features, usage=@usage, base_type=@base_type, featured=@featured, active=@active, image=@image WHERE id=@id`).run({ ...data, image, id });
    } else {
      pid = db.prepare(`INSERT INTO products (category_id,slug,name,grade,short_desc,description,specs,features,usage,base_type,featured,active,image)
        VALUES (@category_id,@slug,@name,@grade,@short_desc,@description,@specs,@features,@usage,@base_type,@featured,@active,@image)`).run({ ...data, image: req.file ? '/uploads/' + req.file.filename : null }).lastInsertRowid;
    }
    // Variantes
    const vid = arr(b.v_id), vlabel = arr(b.v_label), vprice = arr(b.v_price), vcompare = arr(b.v_compare), vstock = arr(b.v_stock), vsku = arr(b.v_sku);
    const keep = [];
    vlabel.forEach((label, i) => {
      label = String(label || '').trim();
      const price = parseFloat(String(vprice[i]).replace(',', '.'));
      if (!label || !(price >= 0)) return;
      const compare = parseFloat(String(vcompare[i] || '').replace(',', '.')) || null;
      const stock = parseInt(vstock[i], 10) || 0;
      const sku = String(vsku[i] || '').trim() || `MD-${slug}-${label}`.toUpperCase().replace(/[^A-Z0-9]+/g, '-');
      const existing = parseInt(vid[i], 10);
      if (existing && db.prepare('SELECT id FROM variants WHERE id = ? AND product_id = ?').get(existing, pid)) {
        db.prepare('UPDATE variants SET label=?, sku=?, price=?, compare_price=?, stock=?, position=? WHERE id=?').run(label, sku, price, compare, stock, i, existing);
        keep.push(existing);
      } else {
        const skuFree = !db.prepare('SELECT id FROM variants WHERE sku = ?').get(sku);
        keep.push(db.prepare('INSERT INTO variants (product_id,label,sku,price,compare_price,stock,position) VALUES (?,?,?,?,?,?,?)').run(pid, label, skuFree ? sku : sku + '-' + Date.now().toString(36), price, compare, stock, i).lastInsertRowid);
      }
    });
    const existingIds = db.prepare('SELECT id FROM variants WHERE product_id = ?').all(pid).map(r => r.id);
    for (const e of existingIds) if (!keep.includes(e)) db.prepare('DELETE FROM variants WHERE id = ?').run(e);
  })();
  req.flash('success', 'Produit enregistré.');
  res.redirect('/admin/produits/' + pid);
});

router.post('/produits/:id/supprimer', (req, res) => {
  const used = db.prepare('SELECT COUNT(*) c FROM order_items WHERE product_id = ?').get(req.params.id).c;
  if (used) {
    db.prepare('UPDATE products SET active = 0 WHERE id = ?').run(req.params.id);
    req.flash('success', 'Ce produit figure dans des commandes : il a été désactivé (masqué de la boutique) au lieu d\'être supprimé.');
  } else {
    db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    req.flash('success', 'Produit supprimé.');
  }
  res.redirect('/admin/produits');
});

// Mise à jour rapide des stocks
router.post('/stocks', (req, res) => {
  // Champs nommés stock_<id> / price_<id> (les noms « stock[12] » seraient lus comme une liste et décaleraient les numéros)
  const upd = db.prepare('UPDATE variants SET stock = ?, price = COALESCE(?, price) WHERE id = ?');
  db.transaction(() => {
    for (const key of Object.keys(req.body)) {
      const m = /^stock_(\d+)$/.exec(key);
      if (!m) continue;
      const price = parseFloat(String(req.body['price_' + m[1]] ?? '').replace(',', '.'));
      upd.run(Math.max(0, parseInt(req.body[key], 10) || 0), price >= 0 ? price : null, Number(m[1]));
    }
  })();
  req.flash('success', 'Stocks et prix mis à jour.');
  res.redirect('/admin/stocks');
});
router.get('/stocks', (req, res) => {
  const rows = db.prepare('SELECT v.*, p.name, p.id pid, c.name cat FROM variants v JOIN products p ON p.id = v.product_id JOIN categories c ON c.id = p.category_id ORDER BY c.position, p.name, v.position').all();
  res.render('admin/stocks', { title: 'Stocks & prix', rows });
});

// ---------- Catégories ----------
router.get('/categories', (req, res) => {
  const categories = db.prepare('SELECT c.*, (SELECT COUNT(*) FROM products WHERE category_id = c.id) n FROM categories c ORDER BY position').all();
  res.render('admin/categories', { title: 'Catégories', categories });
});
router.post('/categories', (req, res) => {
  const b = req.body;
  const id = parseInt(b.id, 10);
  const name = String(b.name || '').trim();
  if (!name) return res.redirect('/admin/categories');
  const vals = { name, slug: slugify(b.slug || name), tagline: b.tagline || '', description: b.description || '', color: /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : '#0b4f8a', position: parseInt(b.position, 10) || 0, icon: b.icon || 'drop' };
  try {
    if (id) db.prepare('UPDATE categories SET name=@name, slug=@slug, tagline=@tagline, description=@description, color=@color, position=@position, icon=@icon WHERE id=@id').run({ ...vals, id });
    else db.prepare('INSERT INTO categories (name,slug,tagline,description,color,position,icon) VALUES (@name,@slug,@tagline,@description,@color,@position,@icon)').run(vals);
    req.flash('success', 'Catégorie enregistrée.');
  } catch (e) { req.flash('error', 'Ce lien (slug) existe déjà.'); }
  res.redirect('/admin/categories');
});
router.post('/categories/:id/supprimer', (req, res) => {
  const n = db.prepare('SELECT COUNT(*) c FROM products WHERE category_id = ?').get(req.params.id).c;
  if (n) req.flash('error', 'Impossible : cette catégorie contient des produits.');
  else { db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id); req.flash('success', 'Catégorie supprimée.'); }
  res.redirect('/admin/categories');
});

// ---------- Messages ----------
router.get('/messages', (req, res) => {
  const kind = ['contact', 'devis'].includes(req.query.type) ? req.query.type : '';
  const messages = db.prepare(`SELECT * FROM messages ${kind ? 'WHERE kind = ?' : ''} ORDER BY id DESC LIMIT 200`).all(...(kind ? [kind] : []));
  res.render('admin/messages', { title: 'Messages & devis', messages, kind, subscribers: db.prepare('SELECT * FROM newsletter ORDER BY created_at DESC').all() });
});
router.post('/messages/:id/lu', (req, res) => { db.prepare('UPDATE messages SET read = 1 - read WHERE id = ?').run(req.params.id); res.redirect('/admin/messages'); });
router.post('/messages/:id/supprimer', (req, res) => { db.prepare('DELETE FROM messages WHERE id = ?').run(req.params.id); res.redirect('/admin/messages'); });

// ---------- Paramètres ----------
const SETTING_KEYS = ['shop_name', 'phone', 'whatsapp', 'email', 'address', 'hours', 'shipping_casa', 'shipping_other', 'free_shipping_from', 'bank_details', 'announcement'];
router.get('/parametres', (req, res) => res.render('admin/settings', { title: 'Paramètres', s: getSettings(), keys: SETTING_KEYS }));
router.post('/parametres', (req, res) => {
  for (const k of SETTING_KEYS) if (req.body[k] !== undefined) setSetting(k, String(req.body[k]).slice(0, 1000));
  req.flash('success', 'Paramètres enregistrés.');
  res.redirect('/admin/parametres');
});
router.post('/mot-de-passe', (req, res) => {
  const a = db.prepare('SELECT * FROM admins WHERE id = ?').get(req.session.admin.id);
  const { current, next: nw, confirm } = req.body;
  if (!bcrypt.compareSync(String(current || ''), a.password_hash)) req.flash('error', 'Mot de passe actuel incorrect.');
  else if (!nw || nw.length < 10) req.flash('error', 'Le nouveau mot de passe doit contenir au moins 10 caractères.');
  else if (nw !== confirm) req.flash('error', 'La confirmation ne correspond pas.');
  else { db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(nw, 12), a.id); req.flash('success', 'Mot de passe modifié.'); }
  res.redirect('/admin/parametres');
});

module.exports = router;
