// Remplit la base avec le catalogue initial (uniquement si elle est vide, sauf --force).
require('dotenv').config();
const { db } = require('./db');
const { categories, products } = require('./seed-data');

function seed({ force = false } = {}) {
  const count = db.prepare('SELECT COUNT(*) c FROM products').get().c;
  if (count > 0 && !force) return false;

  const tx = db.transaction(() => {
    if (force) {
      db.exec('DELETE FROM variants; DELETE FROM products; DELETE FROM categories;');
    }
    const insCat = db.prepare('INSERT INTO categories (slug,name,tagline,description,icon,color,position) VALUES (?,?,?,?,?,?,?)');
    const catIds = {};
    categories.forEach((c, i) => {
      catIds[c.slug] = insCat.run(c.slug, c.name, c.tagline, c.description, c.icon, c.color, i).lastInsertRowid;
    });
    const insProd = db.prepare(`INSERT INTO products (category_id,slug,name,grade,short_desc,description,specs,features,usage,base_type,featured,image)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);
    const insVar = db.prepare('INSERT INTO variants (product_id,label,sku,price,compare_price,stock,position) VALUES (?,?,?,?,?,?,?)');
    for (const p of products) {
      const pid = insProd.run(catIds[p.cat], p.slug, p.name, p.grade, p.short, p.desc,
        JSON.stringify(p.specs), JSON.stringify(p.features), p.usage, p.base, p.featured ? 1 : 0, p.image || null).lastInsertRowid;
      p.variants.forEach((v, i) => {
        const sku = ('MD-' + p.slug.replace(/^midan-/, '') + '-' + v.label).toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/-+$/, '');
        insVar.run(pid, v.label, sku, v.price, v.compare || null, 50 + Math.floor(Math.random() * 150), i);
      });
    }
  });
  tx();
  return true;
}

module.exports = seed;

if (require.main === module) {
  const done = seed({ force: process.argv.includes('--force') });
  console.log(done ? 'Catalogue importé ✔' : 'Catalogue déjà présent (utilisez --force pour réinitialiser).');
}
