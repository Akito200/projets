const crypto = require('crypto');

const STATUSES = {
  nouvelle:      { label: 'Nouvelle',       color: '#0b6bcb' },
  confirmee:     { label: 'Confirmée',      color: '#6a1b9a' },
  preparation:   { label: 'En préparation', color: '#ef6c00' },
  expediee:      { label: 'Expédiée',       color: '#00838f' },
  livree:        { label: 'Livrée',         color: '#2e7d32' },
  annulee:       { label: 'Annulée',        color: '#c62828' },
};

const PAYMENT_METHODS = {
  cod: 'Paiement à la livraison (espèces)',
  virement: 'Virement bancaire',
};

const CITIES = ['Casablanca','Rabat','Salé','Témara','Mohammedia','Marrakech','Fès','Meknès','Tanger','Tétouan','Agadir','Oujda','Kénitra','El Jadida','Safi','Béni Mellal','Khouribga','Settat','Berrechid','Nador','Larache','Ksar El Kébir','Khémisset','Taza','Errachidia','Ouarzazate','Guelmim','Laâyoune','Dakhla','Essaouira','Al Hoceïma','Taroudant','Tiznit','Inezgane','Berkane','Sidi Kacem','Sidi Slimane','Youssoufia','Fquih Ben Salah','Autre ville'];

const SECTORS = ['Garage / Centre auto', 'Transport & logistique', 'Agriculture', 'BTP / Travaux publics', 'Industrie', 'Pêche / Marine', 'Revendeur / Distributeur', 'Station-service', 'Collectivité / Administration', 'Autre'];

function money(n) {
  return Number(n || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/[\s\u202f]/g, '\u00a0') + '\u00a0DH';
}

function formatDate(d) {
  if (!d) return '';
  const date = new Date(d.replace(' ', 'T') + (d.includes('Z') ? '' : 'Z'));
  return date.toLocaleString('fr-FR', { timeZone: 'Africa/Casablanca', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function slugify(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function randomToken(n = 24) { return crypto.randomBytes(n).toString('hex'); }

function parseJSON(s, fallback = []) { try { return JSON.parse(s) ?? fallback; } catch { return fallback; } }

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Téléphone marocain : 06/07/05 + 8 chiffres, ou +212
function normalizePhone(p) {
  let s = String(p || '').replace(/[\s.\-()]/g, '');
  if (s.startsWith('+212')) s = '0' + s.slice(4);
  else if (s.startsWith('00212')) s = '0' + s.slice(5);
  else if (s.startsWith('212') && s.length === 12) s = '0' + s.slice(3);
  return /^0[5-7]\d{8}$/.test(s) ? s : null;
}

function isEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '')); }

// Assombrit / éclaircit une couleur hexadécimale
function shade(hex, amt) {
  const n = parseInt(String(hex || '#0b4f8a').replace('#', ''), 16);
  const c = v => Math.max(0, Math.min(255, v));
  return '#' + ((c((n >> 16) + amt) << 16) | (c(((n >> 8) & 255) + amt) << 8) | c((n & 255) + amt)).toString(16).padStart(6, '0');
}

module.exports = { shade, STATUSES, PAYMENT_METHODS, CITIES, SECTORS, money, formatDate, slugify, randomToken, parseJSON, escapeHtml, normalizePhone, isEmail };
