// Envoi d'e-mails (notifications de commande). Si SMTP n'est pas configuré, les e-mails sont affichés dans la console.
const nodemailer = require('nodemailer');

let transporter = null;
if (process.env.SMTP_HOST) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE) === 'true',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}

async function sendMail({ to, subject, html, replyTo }) {
  if (!to) return;
  const from = process.env.MAIL_FROM || 'Ma Boutique <no-reply@example.com>';
  if (!transporter) {
    console.log(`[mail:simulé] À: ${to} | Objet: ${subject}`);
    return;
  }
  try {
    await transporter.sendMail({ from, to, subject, html, replyTo });
  } catch (err) {
    console.error('[mail] Échec envoi :', err.message);
  }
}

module.exports = { sendMail };
