// Usage : npm run create-admin -- email@exemple.ma "MotDePasse" "Nom"
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { db } = require('./db');

const [email, password, name = 'Administrateur'] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error('Usage : npm run create-admin -- email@exemple.ma "MotDePasse(8+ caractères)" "Nom"');
  process.exit(1);
}
const hash = bcrypt.hashSync(password, 12);
db.prepare(`INSERT INTO admins (email,name,password_hash) VALUES (?,?,?)
  ON CONFLICT(email) DO UPDATE SET password_hash=excluded.password_hash, name=excluded.name`).run(email.toLowerCase(), name, hash);
console.log(`Compte administrateur prêt : ${email}`);
