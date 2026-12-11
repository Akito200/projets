require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const compression = require('compression');
const bcrypt = require('bcryptjs');

const { db, getSettings, DATA_DIR } = require('./src/db');
const seed = require('./src/seed');
const SQLiteStore = require('./src/session-store');
const helpers = require('./src/helpers');
const { cartSummary } = require('./src/cart');

const app = express();
const PORT = process.env.PORT || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// --- Premier démarrage : catalogue + compte admin ---
if (seed()) console.log('Catalogue initial importé.');
if (db.prepare('SELECT COUNT(*) c FROM admins').get().c === 0) {
  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  // Pas de mot de passe par défaut dans le code : s'il n'est pas défini dans .env, on en génère un et on l'affiche une seule fois.
  const pass = process.env.ADMIN_PASSWORD || require('crypto').randomBytes(9).toString('base64url');
  if (!process.env.ADMIN_PASSWORD) console.log(`Mot de passe admin généré (à noter) : ${pass}`);
  db.prepare('INSERT INTO admins (email,name,password_hash) VALUES (?,?,?)').run(email, 'Administrateur', bcrypt.hashSync(pass, 12));
  console.log(`Compte admin créé : ${email} (changez le mot de passe dans Paramètres)`);
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:'],
      frameSrc: ['https://www.google.com', 'https://maps.google.com'],
      formAction: ["'self'"],
      upgradeInsecureRequests: IS_PROD ? [] : null,
    },
  },
  crossOriginEmbedderPolicy: false,
}));
app.use(compression());
app.use('/static', express.static(path.join(__dirname, 'public'), { maxAge: IS_PROD ? '7d' : 0 }));
app.use('/uploads', express.static(path.join(DATA_DIR, 'uploads'), { maxAge: '30d' }));
app.use(express.urlencoded({ extended: true, limit: '200kb' }));
app.use(express.json({ limit: '100kb' }));

app.use(session({
  store: new SQLiteStore(),
  name: 'pm.sid',
  secret: process.env.SESSION_SECRET || 'dev-secret-a-changer' /* dev uniquement : définir SESSION_SECRET en production */,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: IS_PROD && process.env.COOKIE_SECURE !== 'false', maxAge: 1000 * 60 * 60 * 24 * 30 },
}));

// --- Variables globales des vues ---
const categoriesStmt = db.prepare('SELECT * FROM categories ORDER BY position, name');
// Produit mis en avant dans le méga-menu : un best-seller avec photo
const megaPromoStmt = db.prepare("SELECT slug, name, short_desc, image, (SELECT label FROM variants WHERE product_id = products.id ORDER BY position LIMIT 1) AS label FROM products WHERE active = 1 ORDER BY (image IS NOT NULL) DESC, featured DESC, id LIMIT 1");
app.use((req, res, next) => {
  if (!req.session.csrf) req.session.csrf = helpers.randomToken(16);
  res.locals.csrf = req.session.csrf;
  res.locals.settings = getSettings();
  res.locals.navCategories = categoriesStmt.all();
  res.locals.megaPromo = megaPromoStmt.get() || null;
  res.locals.h = helpers;
  res.locals.path = req.path;
  res.locals.cartCount = cartSummary(req.session).count;
  res.locals.flash = req.session.flash || null;
  res.locals.baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
  delete req.session.flash;
  req.flash = (type, text) => { req.session.flash = { type, text }; };
  next();
});

// --- CSRF (jeton par session) ---
app.use((req, res, next) => {
  if (!req.session.csrf) req.session.csrf = helpers.randomToken(16);
  res.locals.csrf = req.session.csrf;
  if (req.method === 'POST') {
    const token = (req.body && req.body._csrf) || req.get('x-csrf-token') || req.query._csrf;
    if (token !== req.session.csrf) {
      return res.status(403).render('shop/error', { title: 'Session expirée', code: 403, message: 'Votre session a expiré. Veuillez recharger la page et réessayer.' });
    }
  }
  next();
});

app.use('/admin', require('./src/routes/admin'));
app.use('/', require('./src/routes/shop'));

app.use((req, res) => res.status(404).render('shop/error', { title: 'Page introuvable', code: 404, message: "La page que vous cherchez n'existe pas ou a été déplacée." }));
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 'LIMIT_FILE_SIZE') { req.flash?.('error', 'Image trop lourde (4 Mo maximum).'); return res.redirect('/admin/produits'); }
  res.status(500);
  try { res.render('shop/error', { title: 'Erreur', code: 500, message: 'Une erreur est survenue. Merci de réessayer dans un instant.' }); }
  catch { res.send('Erreur serveur'); }
});

app.listen(PORT, () => console.log(`Petromag en ligne sur http://localhost:${PORT}`));
