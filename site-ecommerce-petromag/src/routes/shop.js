const fs = require('fs');
const path = require('path');
const express = require('express');
const rateLimit = require('express-rate-limit');
const { db, getSettings } = require('../db');
const { getCart, cartSummary } = require('../cart');
const { renderProductSvg } = require('../product-image');
const { sendMail } = require('../mail');
const { UNIVERSES, WIZARD, universeImage } = require('../universes');
const { CITIES, SECTORS, PAYMENT_METHODS, STATUSES, money, parseJSON, normalizePhone, isEmail, randomToken, escapeHtml } = require('../helpers');

const router = express.Router();
const back = req => { const r = req.get('Referrer') || '/'; try { const u = new URL(r, 'http://x'); return u.pathname + u.search; } catch { return '/'; } };

const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false,
  handler: (req, res) => res.status(429).render('shop/error', { title: 'Trop de requêtes', code: 429, message: 'Trop de tentatives. Merci de patienter quelques minutes.' }) });

// ---------- Requêtes ----------
// Colonnes communes aux cartes produit (prix mini, formats, variante pour l'ajout rapide)
const CARD_COLS = `p.*, c.slug AS cat_slug, c.name AS cat_name, c.color AS cat_color,
    (SELECT MIN(price) FROM variants WHERE product_id = p.id) AS min_price,
    (SELECT COUNT(*) FROM variants WHERE product_id = p.id) AS nb_variants,
    (SELECT ROUND(MAX(1.0 - price / compare_price) * 100) FROM variants WHERE product_id = p.id AND compare_price > price) AS promo_pct,
    (SELECT id FROM variants WHERE product_id = p.id AND stock > 0 ORDER BY position, price LIMIT 1) AS quick_vid,
    (SELECT label FROM variants WHERE product_id = p.id AND stock > 0 ORDER BY position, price LIMIT 1) AS quick_label,
    (SELECT group_concat(label, ' · ') FROM (SELECT label FROM variants WHERE product_id = p.id ORDER BY position)) AS formats`;
const Q = {
  catBySlug: db.prepare('SELECT * FROM categories WHERE slug = ?'),
  productBySlug: db.prepare(`SELECT p.*, c.slug AS cat_slug, c.name AS cat_name, c.color AS cat_color FROM products p
    JOIN categories c ON c.id = p.category_id WHERE p.slug = ? AND p.active = 1`),
  variants: db.prepare('SELECT * FROM variants WHERE product_id = ? ORDER BY position, price'),
  featured: db.prepare(`SELECT ${CARD_COLS}
    FROM products p JOIN categories c ON c.id = p.category_id WHERE p.active = 1 AND p.featured = 1 ORDER BY c.position, p.id LIMIT 8`),
  related: db.prepare(`SELECT ${CARD_COLS}
    FROM products p JOIN categories c ON c.id = p.category_id WHERE p.active = 1 AND p.category_id = ? AND p.id != ? LIMIT 4`),
  catCounts: db.prepare('SELECT category_id, COUNT(*) n FROM products WHERE active = 1 GROUP BY category_id'),
};

// Familles de normes (filtre « Normes & homologations »)
const NORM_FAMILIES = [
  ['ACEA', /^ACEA/i],
  ['API', /^API/i],
  ['JASO', /^JASO/i],
  ['ISO / DIN / AFNOR', /^(ISO|DIN|NLGI|AGMA|AFNOR|AUS)/i],
  ['Homologations constructeurs', /^(RENAULT|VW|VOLKSWAGEN|MB|BMW|MAN|VOLVO|MACK|JOHN DEERE|MF|CNH|CAT|CATERPILLAR|ZF|ALLISON|KOMATSU|GM|FORD|PSA|DENISON|PARKER|DETROIT|DEUTZ|CUMMINS|VOITH|SCANIA|DAF|IVECO|FIAT|CASE)/i],
];
const normFamilies = specs => NORM_FAMILIES.filter(([, re]) => specs.some(x => re.test(x))).map(([n]) => n);
const arr = v => (Array.isArray(v) ? v : v ? [v] : []).map(x => String(x).slice(0, 60));
const gradeKey = g => (String(g).match(/\d+/) || [999])[0] * 1 + (/W/.test(g) ? 0 : 0.5);

function parseFilters(query) {
  return {
    q: String(query.q || '').trim().slice(0, 80), sort: String(query.tri || ''),
    visco: arr(query.visco), base: arr(query.base), norme: arr(query.norme),
    categorie: String(query.categorie || '').slice(0, 60),
  };
}

// Catalogue filtré + facettes (avec compteurs) calculées sur la sélection courante
function getCatalog({ cat, q, sort, visco = [], base = [], norme = [] }) {
  const where = ['p.active = 1'], params = {};
  if (cat) { where.push('c.slug = @cat'); params.cat = cat; }
  if (q) {
    where.push('(p.name LIKE @q OR p.grade LIKE @q OR p.short_desc LIKE @q OR p.specs LIKE @q OR p.usage LIKE @q OR c.name LIKE @q)');
    params.q = `%${q}%`;
  }
  const order = { prix_asc: 'min_price ASC', prix_desc: 'min_price DESC', nom: 'p.name ASC' }[sort] || 'c.position, p.featured DESC, p.id';
  const all = db.prepare(`SELECT ${CARD_COLS} FROM products p JOIN categories c ON c.id = p.category_id WHERE ${where.join(' AND ')} ORDER BY ${order}`).all(params)
    .map(p => { const specList = parseJSON(p.specs); return { ...p, specList, norms: normFamilies(specList), keySpecs: specList.filter(x => !/^SAE/i.test(x)).slice(0, 3) }; });
  const count = (list, get) => { const m = new Map(); list.forEach(p => [].concat(get(p)).filter(Boolean).forEach(v => m.set(v, (m.get(v) || 0) + 1))); return m; };
  const facets = {
    visco: [...count(all, p => p.grade)].sort((a, b) => gradeKey(a[0]) - gradeKey(b[0]) || a[0].localeCompare(b[0])),
    base: [...count(all, p => p.base_type)].sort((a, b) => a[0].localeCompare(b[0])),
    norme: [...count(all, p => p.norms)].sort((a, b) => NORM_FAMILIES.findIndex(f => f[0] === a[0]) - NORM_FAMILIES.findIndex(f => f[0] === b[0])),
  };
  const products = all.filter(p => (!visco.length || visco.includes(p.grade)) && (!base.length || base.includes(p.base_type)) && (!norme.length || norme.every(n => p.norms.includes(n))));
  return { products, facets, total: all.length };
}
const listProducts = opts => getCatalog(opts).products;

// Chaîne de requête : conserve les filtres actifs en retirant / ajoutant une valeur
function qsWithout(query, key, value) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (!v || (Array.isArray(v) && !v.length)) continue;
    (Array.isArray(v) ? v : [v]).forEach(x => { if (!(k === key && (value === undefined || x === value))) params.append(k, x); });
  }
  const s = params.toString(); return s ? '?' + s : '';
}

// ---------- Pages catalogue ----------
// Documents (fiches techniques, catalogues) : le lien n'est proposé que si le fichier PDF est présent sur le serveur
const DOCS = path.join(__dirname, '..', '..', 'public', 'docs');
const docUrl = (dir, name) => (fs.existsSync(path.join(DOCS, dir, name)) ? `/static/docs/${dir}/${name}` : null);

// Visuel de chaque gamme = photo d'un de ses produits (de préférence un best-seller)
const photoFor = db.prepare(`SELECT p.image, p.slug, (SELECT label FROM variants WHERE product_id = p.id ORDER BY position LIMIT 1) AS label
  FROM products p WHERE p.category_id = ? AND p.active = 1 ORDER BY (p.image IS NOT NULL) DESC, p.featured DESC, p.id LIMIT 1`);
function tileImages() {
  const m = {};
  db.prepare('SELECT id, slug FROM categories').all().forEach(c => {
    const p = photoFor.get(c.id);
    if (p) m[c.slug] = p.image || `/img/p/${p.slug}.svg?v=${encodeURIComponent(p.label || '')}&bg=0`;
  });
  return m;
}

const CATALOGUES = [
  ['midan-general', 'Catalogue général MIDAN', "L'ensemble de la gamme MIDAN en un seul document."],
  ['ultimate', 'Gamme Ultimate — Automobile', 'Huiles moteur automobile, toutes viscosités.'],
  ['vegatruck', 'Gamme Vegatruck — Poids lourds', 'Huiles moteur pour poids lourds et flottes.'],
  ['moto', 'Gamme Moto', 'Huiles moteur 2T et 4T pour motos.'],
  ['hydro', 'Gamme Hydro — Agriculture & Construction', 'Huiles hydrauliques pour équipements agricoles et engins.'],
  ['marine', 'Gamme Marine — Nautisme', 'Huiles pour moteurs marins et transmissions.'],
  ['transgear', 'Gamme Transgear — Boîtes & ponts', 'Huiles de transmission, boîtes et différentiels.'],
  ['gear', 'Gamme Gear ATF — Boîtes automatiques', 'Huiles pour boîtes de vitesses automatiques.'],
  ['graisses', 'Gamme Graisses', 'Graisses multi-usages et spécialisées.'],
  ['adblue', 'AdBlue', 'Solution pour systèmes SCR.'],
  ['antigel', 'Liquide de refroidissement', 'Protection contre la corrosion et la surchauffe.'],
];
router.get('/catalogues', (req, res) => res.render('shop/catalogues', { title: 'Catalogues', items: CATALOGUES.map(([f, title, desc]) => ({ title, desc, url: docUrl('catalogues', f + '.pdf') })) }));

router.get('/', (req, res) => {
  const counts = Object.fromEntries(Q.catCounts.all().map(r => [r.category_id, r.n]));
  const totalProducts = Object.values(counts).reduce((a, b) => a + b, 0);
  // Grades disponibles par gamme (alimente le moteur « Trouver mon huile »)
  const rows = db.prepare('SELECT c.slug, p.grade, p.base_type FROM products p JOIN categories c ON c.id = p.category_id WHERE p.active = 1 AND p.grade IS NOT NULL').all();
  const finderMap = { '': [...new Set(rows.map(r => r.grade))].sort((a, b) => gradeKey(a) - gradeKey(b)) };
  rows.forEach(r => { (finderMap[r.slug] = finderMap[r.slug] || []); if (!finderMap[r.slug].includes(r.grade)) finderMap[r.slug].push(r.grade); });
  Object.values(finderMap).forEach(l => l.sort((a, b) => gradeKey(a) - gradeKey(b)));
  const bases = [...new Set(rows.map(r => r.base_type).filter(Boolean))].sort();
  res.render('shop/home', { title: null, featured: Q.featured.all().map(p => { const sl = parseJSON(p.specs); return { ...p, keySpecs: sl.filter(x => !/^SAE/i.test(x)).slice(0, 3) }; }), counts, totalProducts, finderMap, finderBases: bases, tileImg: tileImages() });
});

function renderCatalog(req, res, category) {
  const f = parseFilters(req.query);
  const { products, facets, total } = getCatalog({ cat: category && category.slug, ...f });
  const query = { q: f.q, tri: f.sort, visco: f.visco, base: f.base, norme: f.norme, categorie: req.path === '/produits' && category ? category.slug : '' };
  const title = category ? category.name : f.q ? `Recherche : ${f.q}` : 'Tous nos produits';
  res.render('shop/catalog', { title, category, products, facets, total, f, query, qsWithout, tileImg: tileImages(),
    hasFilters: !!(f.visco.length || f.base.length || f.norme.length) });
}
router.get('/produits', (req, res) => renderCatalog(req, res, Q.catBySlug.get(String(req.query.categorie || '')) || null));
// Page « univers » d'une gamme : visuel, guide de choix, produits, FAQ (style sites de marques d'huiles)
router.get('/categorie/:slug', (req, res, next) => {
  const category = Q.catBySlug.get(req.params.slug);
  if (!category) return next();
  const u = UNIVERSES[category.slug];
  if (!u || req.query.q || req.query.visco || req.query.base || req.query.norme) return renderCatalog(req, res, category);
  const products = listProducts({ cat: category.slug });
  const others = db.prepare('SELECT slug, name, icon, color, tagline FROM categories WHERE slug != ? ORDER BY position').all(category.slug);
  res.render('shop/universe', { title: u.title, metaDescription: u.lead, category, u, products, others, image: universeImage(category.slug),
    jsonLd: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: u.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) } });
});

// Guide « Choisir mon huile » (arbre de décision côté navigateur)
router.get('/choisir-mon-huile', (req, res) => {
  const cats = Object.fromEntries(db.prepare('SELECT slug, name FROM categories').all().map(c => [c.slug, c.name]));
  res.render('shop/wizard', { title: 'Choisir mon huile', metaDescription: "Répondez à quelques questions : nous vous indiquons la viscosité et la gamme MIDAN adaptées à votre véhicule.", wizard: WIZARD, cats });
});

// Comparateur (jusqu'à 4 produits)
router.get('/comparer', (req, res) => {
  const ids = [...new Set(String(req.query.ids || '').split(',').map(x => parseInt(x, 10)).filter(Boolean))].slice(0, 4);
  const items = ids.length ? db.prepare(`SELECT ${CARD_COLS} FROM products p JOIN categories c ON c.id = p.category_id WHERE p.active = 1 AND p.id IN (${ids.map(() => '?').join(',')})`).all(...ids)
    .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)).map(p => ({ ...p, specList: parseJSON(p.specs), featList: parseJSON(p.features) })) : [];
  res.render('shop/compare', { title: 'Comparer les produits', items, ids: items.map(i => i.id) });
});

// Fiche technique imprimable
router.get('/produit/:slug/fiche', (req, res, next) => {
  const product = Q.productBySlug.get(req.params.slug);
  if (!product) return next();
  res.render('shop/datasheet', { title: 'Fiche technique ' + product.name, product, variants: Q.variants.all(product.id), specs: parseJSON(product.specs), features: parseJSON(product.features), settings: getSettings(), baseUrl: res.locals.baseUrl });
});

router.get('/produit/:slug', (req, res, next) => {
  const product = Q.productBySlug.get(req.params.slug);
  if (!product) return next();
  const variants = Q.variants.all(product.id);
  res.render('shop/product', {
    title: product.name, product, variants,
    specs: parseJSON(product.specs), features: parseJSON(product.features),
    related: Q.related.all(product.category_id, product.id).map(p => { const sl = parseJSON(p.specs); return { ...p, keySpecs: sl.filter(x => !/^SAE/i.test(x)).slice(0, 3) }; }),
    metaDescription: product.short_desc,
    pdfUrl: docUrl('fiches', product.slug + '.pdf'),
  });
});

// Visuel produit généré
router.get('/img/p/:slug.svg', (req, res) => {
  const p = db.prepare('SELECT p.*, c.slug AS cslug, c.color FROM products p JOIN categories c ON c.id = p.category_id WHERE p.slug = ?').get(req.params.slug);
  if (!p) return res.status(404).end();
  res.type('image/svg+xml').set('Cache-Control', 'public, max-age=86400')
    .send(renderProductSvg(p, { slug: p.cslug, color: p.color }, String(req.query.v || '').slice(0, 20), { transparent: req.query.bg === '0' }));
});

// ---------- Panier ----------
function wantsJson(req) { return req.xhr || (req.get('accept') || '').includes('application/json'); }

router.get('/panier/mini', (req, res) => {
  const c = cartSummary(req.session);
  res.json({
    count: c.count, subtotal: money(c.subtotal), remaining: c.remainingForFree, remainingText: money(c.remainingForFree), freeFrom: c.freeFrom,
    progress: c.freeFrom ? Math.min(100, Math.round(c.subtotal / c.freeFrom * 100)) : 100,
    items: c.items.map(i => ({ id: i.variantId, name: i.name, label: i.label, qty: i.qty, total: money(i.total), slug: i.slug,
      image: i.image || `/img/p/${i.slug}.svg?v=${encodeURIComponent(i.label)}` })),
  });
});

router.get('/panier', (req, res) => {
  res.render('shop/cart', { title: 'Mon panier', cart: cartSummary(req.session) });
});

router.post('/panier/ajouter', (req, res) => {
  const variantId = parseInt(req.body.variant_id, 10);
  const qty = Math.max(1, Math.min(999, parseInt(req.body.qty, 10) || 1));
  const v = db.prepare('SELECT v.*, p.name, p.active FROM variants v JOIN products p ON p.id = v.product_id WHERE v.id = ?').get(variantId);
  if (!v || !v.active) {
    if (wantsJson(req)) return res.status(400).json({ ok: false, message: 'Produit indisponible.' });
    req.flash('error', 'Produit indisponible.');
    return res.redirect(back(req));
  }
  const cart = getCart(req.session);
  const line = cart.find(l => l.variantId === variantId);
  if (line) line.qty = Math.min(999, line.qty + qty); else cart.push({ variantId, qty });
  const summary = cartSummary(req.session);
  if (wantsJson(req)) return res.json({ ok: true, count: summary.count, message: `${v.name} (${v.label}) ajouté au panier`, subtotal: money(summary.subtotal) });
  req.flash('success', `${v.name} (${v.label}) a été ajouté à votre panier.`);
  res.redirect(req.body.redirect === 'cart' ? '/panier' : back(req));
});

router.post('/panier/maj', (req, res) => {
  const cart = getCart(req.session);
  // Champs nommés qty_<id> (voir admin : « qty[12] » serait lu comme une liste et décalerait les numéros)
  for (const line of cart) {
    const v = req.body['qty_' + line.variantId];
    if (v !== undefined) line.qty = Math.max(0, Math.min(999, parseInt(v, 10) || 0));
  }
  req.session.cart = cart.filter(l => l.qty > 0);
  req.flash('success', 'Panier mis à jour.');
  res.redirect('/panier');
});

router.post('/panier/supprimer/:id', (req, res) => {
  req.session.cart = getCart(req.session).filter(l => l.variantId !== parseInt(req.params.id, 10));
  if (wantsJson(req)) return res.json({ ok: true });
  res.redirect('/panier');
});

// ---------- Commande ----------
router.get('/commande', (req, res) => {
  const cart = cartSummary(req.session);
  if (!cart.items.length) return res.redirect('/panier');
  res.render('shop/checkout', { title: 'Finaliser ma commande', cart, cities: CITIES, payments: PAYMENT_METHODS, form: req.session.lastCheckout || {}, errors: {} });
});

// Recalcul des frais de livraison (AJAX)
router.get('/commande/frais', (req, res) => {
  const cart = cartSummary(req.session, String(req.query.ville || ''));
  res.json({ shipping: cart.shipping, shippingText: cart.shipping ? money(cart.shipping) : 'Offerte', total: money(cart.total) });
});

function nextOrderNumber() {
  const d = new Date();
  const prefix = `PM${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}`;
  const last = db.prepare("SELECT number FROM orders WHERE number LIKE ? ORDER BY id DESC LIMIT 1").get(prefix + '-%');
  const n = last ? parseInt(last.number.split('-')[1], 10) + 1 : 1;
  return `${prefix}-${String(n).padStart(4, '0')}`;
}

router.post('/commande', formLimiter, (req, res) => {
  const b = req.body;
  const form = {
    customer_type: b.customer_type === 'professionnel' ? 'professionnel' : 'particulier',
    company: String(b.company || '').trim().slice(0, 120),
    ice: String(b.ice || '').trim().slice(0, 20),
    first_name: String(b.first_name || '').trim().slice(0, 60),
    last_name: String(b.last_name || '').trim().slice(0, 60),
    phone: String(b.phone || '').trim(),
    email: String(b.email || '').trim().toLowerCase().slice(0, 120),
    city: String(b.city || '').trim(),
    address: String(b.address || '').trim().slice(0, 300),
    notes: String(b.notes || '').trim().slice(0, 500),
    payment_method: PAYMENT_METHODS[b.payment_method] ? b.payment_method : '',
  };
  const errors = {};
  if (!form.first_name) errors.first_name = 'Prénom requis';
  if (!form.last_name) errors.last_name = 'Nom requis';
  const phone = normalizePhone(form.phone);
  if (!phone) errors.phone = 'Numéro marocain invalide (ex : 06 12 34 56 78)';
  if (form.email && !isEmail(form.email)) errors.email = 'Adresse e-mail invalide';
  if (!CITIES.includes(form.city)) errors.city = 'Choisissez une ville';
  if (form.address.length < 8) errors.address = 'Adresse de livraison complète requise';
  if (!form.payment_method) errors.payment_method = 'Choisissez un mode de paiement';
  if (form.customer_type === 'professionnel' && !form.company) errors.company = 'Raison sociale requise';
  if (!b.cgv) errors.cgv = 'Vous devez accepter les conditions générales de vente';

  const cart = cartSummary(req.session, form.city);
  if (!cart.items.length) return res.redirect('/panier');
  for (const it of cart.items) {
    if (it.stock < it.qty) errors.stock = `Stock insuffisant pour ${it.name} (${it.label}) : ${Math.max(0, it.stock)} disponible(s).`;
  }
  req.session.lastCheckout = { ...form, cgv: undefined };
  if (Object.keys(errors).length) {
    return res.status(422).render('shop/checkout', { title: 'Finaliser ma commande', cart, cities: CITIES, payments: PAYMENT_METHODS, form, errors });
  }

  const token = randomToken(16);
  let orderId, number;
  db.transaction(() => {
    number = nextOrderNumber();
    orderId = db.prepare(`INSERT INTO orders (number,token,customer_type,company,ice,first_name,last_name,phone,email,city,address,notes,payment_method,subtotal,shipping,total)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(number, token, form.customer_type, form.company || null, form.ice || null,
      form.first_name, form.last_name, phone, form.email || null, form.city, form.address, form.notes || null,
      form.payment_method, cart.subtotal, cart.shipping, cart.total).lastInsertRowid;
    const insItem = db.prepare('INSERT INTO order_items (order_id,product_id,variant_id,name,variant_label,sku,unit_price,quantity,line_total) VALUES (?,?,?,?,?,?,?,?,?)');
    const decStock = db.prepare('UPDATE variants SET stock = stock - ? WHERE id = ?');
    for (const it of cart.items) {
      insItem.run(orderId, it.productId, it.variantId, it.name, it.label, it.sku, it.price, it.qty, it.total);
      decStock.run(it.qty, it.variantId);
    }
    db.prepare('INSERT INTO order_history (order_id,status,note) VALUES (?,?,?)').run(orderId, 'nouvelle', 'Commande passée en ligne');
  })();

  req.session.cart = [];
  req.session.lastOrder = { number, token };
  notifyOrder(orderId).catch(() => {});
  res.redirect(`/commande/merci/${number}?t=${token}`);
});

async function notifyOrder(orderId) {
  const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);
  const s = getSettings();
  const rows = items.map(i => `<tr><td style="padding:6px;border-bottom:1px solid #eee">${escapeHtml(i.name)} — ${escapeHtml(i.variant_label)}</td><td style="padding:6px;border-bottom:1px solid #eee;text-align:center">${i.quantity}</td><td style="padding:6px;border-bottom:1px solid #eee;text-align:right">${money(i.line_total)}</td></tr>`).join('');
  const table = `<table style="width:100%;border-collapse:collapse;font-family:Arial">${rows}
    <tr><td colspan="2" style="padding:6px;text-align:right">Sous-total</td><td style="padding:6px;text-align:right">${money(o.subtotal)}</td></tr>
    <tr><td colspan="2" style="padding:6px;text-align:right">Livraison</td><td style="padding:6px;text-align:right">${o.shipping ? money(o.shipping) : 'Offerte'}</td></tr>
    <tr><td colspan="2" style="padding:6px;text-align:right"><b>Total</b></td><td style="padding:6px;text-align:right"><b>${money(o.total)}</b></td></tr></table>`;
  const base = process.env.BASE_URL || '';
  // Client
  if (o.email) {
    await sendMail({ to: o.email, subject: `Votre commande ${o.number} — ${s.shop_name}`, html:
      `<div style="font-family:Arial;max-width:600px;margin:auto"><h2 style="color:#0b2a4a">Merci pour votre commande !</h2>
      <p>Bonjour ${escapeHtml(o.first_name)},</p><p>Nous avons bien reçu votre commande <b>${o.number}</b>. Un conseiller vous appellera au <b>${o.phone}</b> pour la confirmer.</p>
      ${table}<p>Mode de paiement : ${PAYMENT_METHODS[o.payment_method]}</p>
      ${o.payment_method === 'virement' ? `<p style="white-space:pre-line;background:#f5f7fa;padding:10px">${escapeHtml(s.bank_details)}\nRéférence : ${o.number}</p>` : ''}
      <p>Suivre ma commande : <a href="${base}/suivi">${base}/suivi</a></p><p>— L'équipe ${s.shop_name} · ${s.phone}</p></div>` });
  }
  // Admin
  await sendMail({ to: process.env.ORDER_NOTIFY_EMAIL || s.email, replyTo: o.email || undefined,
    subject: `🛒 Nouvelle commande ${o.number} — ${money(o.total)} (${o.city})`, html:
    `<div style="font-family:Arial"><h2>Nouvelle commande ${o.number}</h2>
    <p><b>${escapeHtml(o.first_name)} ${escapeHtml(o.last_name)}</b>${o.company ? ' — ' + escapeHtml(o.company) : ''}<br>${o.phone} · ${escapeHtml(o.email || '')}<br>${escapeHtml(o.address)}, ${escapeHtml(o.city)}</p>
    ${table}<p>Paiement : ${PAYMENT_METHODS[o.payment_method]}</p>${o.notes ? `<p>Note : ${escapeHtml(o.notes)}</p>` : ''}
    <p><a href="${base}/admin/commandes/${o.id}">Ouvrir dans l'administration</a></p></div>` });
}

router.get('/commande/merci/:number', (req, res, next) => {
  const order = db.prepare('SELECT * FROM orders WHERE number = ? AND token = ?').get(req.params.number, String(req.query.t || ''));
  if (!order) return next();
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  res.render('shop/thanks', { title: 'Commande confirmée', order, items, payments: PAYMENT_METHODS });
});

// ---------- Suivi de commande ----------
router.get('/suivi', (req, res) => res.render('shop/tracking', { title: 'Suivre ma commande', order: null, error: null, form: {} }));
router.post('/suivi', formLimiter, (req, res) => {
  const number = String(req.body.number || '').trim().toUpperCase();
  const phone = normalizePhone(req.body.phone);
  const order = phone ? db.prepare('SELECT * FROM orders WHERE number = ? AND phone = ?').get(number, phone) : null;
  if (!order) return res.render('shop/tracking', { title: 'Suivre ma commande', order: null, error: 'Aucune commande trouvée avec ces informations.', form: req.body });
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  const history = db.prepare('SELECT * FROM order_history WHERE order_id = ? ORDER BY id').all(order.id);
  res.render('shop/tracking', { title: 'Suivre ma commande', order, items, history, statuses: STATUSES, error: null, form: req.body });
});

// ---------- Contact & devis ----------
router.get('/contact', (req, res) => res.render('shop/contact', { title: 'Contact', form: {}, errors: {}, sent: req.query.ok === '1' }));
router.post('/contact', formLimiter, async (req, res) => {
  const f = { name: String(req.body.name || '').trim().slice(0, 100), phone: String(req.body.phone || '').trim().slice(0, 30), email: String(req.body.email || '').trim().slice(0, 120), subject: String(req.body.subject || '').trim().slice(0, 150), body: String(req.body.body || '').trim().slice(0, 3000) };
  const errors = {};
  if (!f.name) errors.name = 'Nom requis';
  if (!f.email && !f.phone) errors.email = 'Indiquez un e-mail ou un téléphone';
  if (f.email && !isEmail(f.email)) errors.email = 'E-mail invalide';
  if (f.body.length < 10) errors.body = 'Votre message est trop court';
  if (req.body.website) return res.redirect('/contact?ok=1'); // pot de miel anti-spam
  if (Object.keys(errors).length) return res.status(422).render('shop/contact', { title: 'Contact', form: f, errors, sent: false });
  db.prepare('INSERT INTO messages (kind,name,phone,email,subject,body) VALUES (?,?,?,?,?,?)').run('contact', f.name, f.phone, f.email, f.subject, f.body);
  sendMail({ to: getSettings().email, replyTo: f.email || undefined, subject: `Contact site : ${f.subject || f.name}`, html: `<p><b>${escapeHtml(f.name)}</b> · ${escapeHtml(f.phone)} · ${escapeHtml(f.email)}</p><p style="white-space:pre-line">${escapeHtml(f.body)}</p>` });
  res.redirect('/contact?ok=1');
});

router.get('/devis', (req, res) => res.render('shop/quote', { title: 'Demande de devis professionnel', form: { body: req.query.produit ? `Produit : ${req.query.produit}\nQuantité souhaitée : ` : '' }, errors: {}, sent: req.query.ok === '1', sectors: SECTORS, cities: CITIES }));
router.post('/devis', formLimiter, (req, res) => {
  const f = {};
  for (const k of ['name', 'company', 'phone', 'email', 'city', 'sector', 'body']) f[k] = String(req.body[k] || '').trim().slice(0, k === 'body' ? 3000 : 120);
  const errors = {};
  if (!f.name) errors.name = 'Nom requis';
  if (!f.company) errors.company = 'Société requise';
  if (!normalizePhone(f.phone)) errors.phone = 'Téléphone invalide';
  if (f.email && !isEmail(f.email)) errors.email = 'E-mail invalide';
  if (f.body.length < 10) errors.body = 'Décrivez votre besoin (produits, quantités…)';
  if (req.body.website) return res.redirect('/devis?ok=1');
  if (Object.keys(errors).length) return res.status(422).render('shop/quote', { title: 'Demande de devis professionnel', form: f, errors, sent: false, sectors: SECTORS, cities: CITIES });
  db.prepare('INSERT INTO messages (kind,name,company,phone,email,city,sector,subject,body) VALUES (?,?,?,?,?,?,?,?,?)').run('devis', f.name, f.company, f.phone, f.email, f.city, f.sector, 'Demande de devis', f.body);
  sendMail({ to: getSettings().email, replyTo: f.email || undefined, subject: `Demande de devis : ${f.company}`, html: `<p><b>${escapeHtml(f.name)}</b> — ${escapeHtml(f.company)} (${escapeHtml(f.sector)}, ${escapeHtml(f.city)})<br>${escapeHtml(f.phone)} · ${escapeHtml(f.email)}</p><p style="white-space:pre-line">${escapeHtml(f.body)}</p>` });
  res.redirect('/devis?ok=1');
});

router.post('/newsletter', formLimiter, (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (isEmail(email)) {
    db.prepare('INSERT OR IGNORE INTO newsletter (email) VALUES (?)').run(email);
    req.flash('success', 'Merci ! Vous êtes inscrit(e) à notre newsletter.');
  } else req.flash('error', 'Adresse e-mail invalide.');
  res.redirect(back(req));
});

// ---------- Pages d'information ----------
const pages = {
  'a-propos': 'Qui sommes-nous',
  'faq': 'Questions fréquentes',
  'livraison': 'Livraison & retours',
  'cgv': 'Conditions générales de vente',
  'mentions-legales': 'Mentions légales',
  'confidentialite': 'Politique de confidentialité',
  'conseils': 'Bien choisir son huile moteur',
};
for (const [slug, title] of Object.entries(pages)) {
  router.get('/' + slug, (req, res) => res.render('pages/' + slug, { title }));
}
router.get('/qui-sommes-nous', (req, res) => res.redirect(301, '/a-propos'));

// ---------- SEO ----------
router.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nDisallow: /panier\nDisallow: /commande\nSitemap: ${res.locals.baseUrl}/sitemap.xml\n`));
router.get('/sitemap.xml', (req, res) => {
  const base = res.locals.baseUrl;
  const urls = ['/', '/produits', '/catalogues', '/choisir-mon-huile', '/contact', '/devis', '/suivi', ...Object.keys(pages).map(p => '/' + p)];
  db.prepare('SELECT slug FROM categories').all().forEach(c => urls.push('/categorie/' + c.slug));
  db.prepare('SELECT slug FROM products WHERE active = 1').all().forEach(p => urls.push('/produit/' + p.slug));
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${base}${u}</loc></url>`).join('')}</urlset>`);
});

module.exports = router;
