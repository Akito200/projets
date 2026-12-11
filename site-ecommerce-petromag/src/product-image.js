// Génère un visuel produit SVG réaliste (bidon, jerrican, fût, pot) aux couleurs de la gamme.
// Paramètres : ?v=<format>  ·  ?bg=0 pour un fond transparent (hero, panier latéral)
const { escapeHtml } = require('./helpers');

function shade(hex, amt) {
  const n = parseInt(String(hex).replace('#', ''), 16) || 0x0b4f8a;
  const c = v => Math.max(0, Math.min(255, v));
  const r = c((n >> 16) + amt), g = c(((n >> 8) & 255) + amt), b = c((n & 255) + amt);
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

// Mélange une couleur avec du blanc (t = 0 → couleur, 1 → blanc)
function tint(hex, t) {
  const n = parseInt(String(hex).replace('#', ''), 16) || 0x0b4f8a;
  const m = v => Math.round(v + (255 - v) * t);
  return '#' + ((m(n >> 16) << 16) | (m((n >> 8) & 255) << 8) | m(n & 255)).toString(16).padStart(6, '0');
}

// Étiquette premium : bandeau marque, vague dorée, grade, gamme, technologie, format
function label({ x, y, w, h, color, grade, line, sub, size, rx = 12 }) {
  const g = escapeHtml(grade || '');
  const fs = Math.min(w / (Math.max(g.length, 3) * 0.62), h * 0.26);
  const cx = x + w / 2;
  return `
  <g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#fff"/>
    <clipPath id="lc"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath>
    <g clip-path="url(#lc)">
      <rect x="${x}" y="${y}" width="${w}" height="${h * 0.3}" fill="#0a1626"/>
      <path d="M${x} ${y + h * 0.3} C ${x + w * 0.3} ${y + h * 0.22}, ${x + w * 0.6} ${y + h * 0.38}, ${x + w} ${y + h * 0.27} L ${x + w} ${y + h * 0.33} C ${x + w * 0.6} ${y + h * 0.44}, ${x + w * 0.3} ${y + h * 0.28}, ${x} ${y + h * 0.36} Z" fill="url(#gold)"/>
      <rect x="${x}" y="${y + h - h * 0.13}" width="${w}" height="${h * 0.13}" fill="${color}"/>
      <rect x="${x}" y="${y}" width="${w * 0.42}" height="${h}" fill="#fff" opacity=".0"/>
    </g>
    <text x="${cx}" y="${y + h * 0.2}" text-anchor="middle" font-family="Sora,Montserrat,Arial,sans-serif" font-weight="800" font-size="${Math.min(26, w * 0.17)}" fill="#fff" letter-spacing="${w * 0.03}">MIDAN</text>
    <text x="${cx}" y="${y + h * 0.58}" text-anchor="middle" font-family="Sora,Montserrat,Arial,sans-serif" font-weight="800" font-size="${fs}" fill="#0a1626">${g}</text>
    <text x="${cx}" y="${y + h * 0.71}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="${Math.min(13, w * 0.085)}" fill="${color}" letter-spacing="1.2">${escapeHtml((line || '').toUpperCase()).slice(0, 20)}</text>
    <text x="${cx}" y="${y + h * 0.8}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${Math.min(10.5, w * 0.07)}" fill="#7a8796">${escapeHtml(sub || '').slice(0, 26)}</text>
    <text x="${cx}" y="${y + h * 0.955}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="${Math.min(11, w * 0.075)}" fill="#fff" letter-spacing="1">${escapeHtml(size || '')}</text>
  </g>`;
}

const gloss = (d, o = 0.55) => `<path d="${d}" fill="url(#gloss)" opacity="${o}"/>`;

function cap(x, y, w, h, color) {
  const ridges = Array.from({ length: Math.floor(w / 7) }, (_, i) => `<rect x="${x + 4 + i * 7}" y="${y + 4}" width="2.4" height="${h - 8}" rx="1" fill="#000" opacity=".18"/>`).join('');
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="url(#cap)"/>${ridges}<rect x="${x + 3}" y="${y + 2}" width="${w * 0.35}" height="${h - 4}" rx="4" fill="#fff" opacity=".18"/>`;
}

function bottle(c, o) {
  const body = 'M118 128 Q118 98 158 92 L242 92 Q282 98 282 128 L296 336 Q296 372 260 372 L140 372 Q104 372 104 336 Z';
  return `
  ${cap(166, 34, 68, 44, c)}
  <rect x="156" y="72" width="88" height="24" rx="8" fill="${shade(c, -45)}"/>
  <path d="${body}" fill="url(#body)"/>
  <path d="M258 100 Q296 112 300 170 L304 300" stroke="${shade(c, 70)}" stroke-width="10" fill="none" opacity=".35" stroke-linecap="round"/>
  ${label({ x: 124, y: 150, w: 152, h: 190, color: c, ...o })}
  ${gloss('M126 120 Q132 102 156 98 L170 98 Q146 120 142 180 L136 350 Q120 345 118 330 Z')}`;
}

function jerrycan(c, o) {
  const body = 'M78 104 Q78 78 104 78 L300 78 Q326 78 326 104 L326 350 Q326 374 302 374 L102 374 Q78 374 78 350 Z';
  return `
  ${cap(92, 34, 54, 40, c)}
  <rect x="86" y="68" width="66" height="16" rx="6" fill="${shade(c, -45)}"/>
  <path d="M184 46 L296 46 Q322 46 322 72 L322 96 L176 96 L176 54 Q176 46 184 46 Z" fill="${shade(c, -30)}"/>
  <rect x="198" y="58" width="104" height="24" rx="12" fill="#04101d" opacity=".55"/>
  <path d="${body}" fill="url(#body)"/>
  <path d="M96 120 L96 340 M308 120 L308 340" stroke="#000" stroke-width="3" opacity=".08"/>
  ${label({ x: 110, y: 140, w: 184, h: 206, color: c, ...o })}
  ${gloss('M88 96 Q92 84 110 84 L132 84 Q104 110 102 180 L100 360 Q88 356 86 340 Z')}`;
}

function drum(c, o) {
  return `
  <path d="M80 70 L80 346 Q80 376 200 376 Q320 376 320 346 L320 70 Z" fill="url(#body)"/>
  <ellipse cx="200" cy="70" rx="120" ry="24" fill="${shade(c, -35)}"/>
  <ellipse cx="200" cy="70" rx="108" ry="18" fill="${shade(c, -10)}"/>
  <ellipse cx="156" cy="66" rx="14" ry="5" fill="#04101d" opacity=".5"/>
  <ellipse cx="246" cy="72" rx="8" ry="3" fill="#04101d" opacity=".4"/>
  <path d="M80 150 Q200 180 320 150 M80 290 Q200 320 320 290" stroke="${shade(c, -45)}" stroke-width="7" fill="none"/>
  ${label({ x: 120, y: 168, w: 160, h: 118, color: c, ...o, rx: 8 })}
  ${gloss('M92 84 Q100 92 122 96 L118 360 Q96 352 92 340 Z', 0.45)}`;
}

function tub(c, o) {
  return `
  <rect x="82" y="92" width="236" height="42" rx="12" fill="${shade(c, -35)}"/>
  <rect x="88" y="96" width="224" height="10" rx="5" fill="#fff" opacity=".18"/>
  <path d="M94 134 L306 134 L292 358 Q290 374 274 374 L126 374 Q110 374 108 358 Z" fill="url(#body)"/>
  ${label({ x: 120, y: 160, w: 160, h: 184, color: c, ...o })}
  ${gloss('M100 140 L130 140 Q118 220 122 368 Q112 366 110 356 Z', 0.45)}`;
}

function cartridge(c, o) {
  return `
  <path d="M182 20 L218 20 L214 64 L186 64 Z" fill="${shade(c, -40)}"/>
  <rect x="146" y="60" width="108" height="26" rx="8" fill="${shade(c, -45)}"/>
  <rect x="140" y="84" width="120" height="290" rx="14" fill="url(#body)"/>
  ${label({ x: 148, y: 140, w: 104, h: 190, color: c, ...o })}
  ${gloss('M146 92 L168 92 L164 368 L146 366 Z', 0.4)}`;
}

function renderProductSvg(product, category, variantLabel, { transparent = false } = {}) {
  const color = category?.color || '#0b4f8a';
  const v = (variantLabel || '').toLowerCase();
  let shape = bottle;
  if (/400g/.test(v)) shape = cartridge;
  else if (category?.slug === 'graisses') shape = tub;
  else if (/208|1000/.test(v)) shape = drum;
  else if (/20l|10l|18kg/.test(v) || (!v && ['poids-lourds', 'industrie', 'agriculture-tp'].includes(category?.slug))) shape = jerrycan;
  const line = (product.name || '').replace(/^MIDAN\s+/i, '').split(' ')[0] || category?.name;
  const opts = { grade: product.grade, line, sub: product.base_type, size: variantLabel || '' };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" role="img" aria-label="${escapeHtml(product.name)}">
  <defs>
    <linearGradient id="body" x1="0" x2="1">
      <stop offset="0" stop-color="${shade(color, -55)}"/>
      <stop offset=".18" stop-color="${shade(color, 10)}"/>
      <stop offset=".42" stop-color="${shade(color, 35)}"/>
      <stop offset=".7" stop-color="${shade(color, -5)}"/>
      <stop offset="1" stop-color="${shade(color, -65)}"/>
    </linearGradient>
    <linearGradient id="cap" x1="0" x2="1">
      <stop offset="0" stop-color="#05101c"/><stop offset=".45" stop-color="#2a3a4d"/><stop offset="1" stop-color="#05101c"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" x2="1">
      <stop offset="0" stop-color="#ffcf5c"/><stop offset=".5" stop-color="#ffb81c"/><stop offset="1" stop-color="#e48a00"/>
    </linearGradient>
    <linearGradient id="gloss" x1="0" x2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="bg" cx=".5" cy=".42" r=".75">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="${tint(color, .95)}"/><stop offset="1" stop-color="${tint(color, .86)}"/>
    </radialGradient>
    <radialGradient id="shadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  </defs>
  ${transparent ? '' : '<rect width="400" height="400" fill="url(#bg)"/>'}
  <ellipse cx="200" cy="380" rx="150" ry="14" fill="url(#shadow)"/>
  ${shape(color, opts)}
</svg>`;
}

module.exports = { renderProductSvg };
