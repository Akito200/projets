# Petromag — Boutique en ligne des lubrifiants MIDAN

> **À propos de ce dépôt.** Code d'une boutique en ligne que j'ai développée pour une entreprise de lubrifiants au Maroc (Node.js, Express, EJS, SQLite). Les logos, photos produits, vidéos, documents commerciaux et coordonnées réelles ne sont pas inclus (la base de démarrage utilise des valeurs d'exemple) : le site se lance et fonctionne, mais sans ces visuels. Le catalogue de `src/seed-data.js` appartient à l'entreprise.


Site e-commerce complet : catalogue, panier, commande (paiement à la livraison ou virement), suivi de commande, demandes de devis pro, et une **administration** pour gérer les commandes, produits, stocks, prix et messages.

---

## Sommaire
1. [Ce que contient le site](#1-ce-que-contient-le-site)
2. [Lancer le site sur votre ordinateur](#2-lancer-le-site-sur-votre-ordinateur)
3. [Utiliser l'administration](#3-utiliser-ladministration)
4. [Mettre le site en ligne (hébergement)](#4-mettre-le-site-en-ligne)
   - [Option A — Serveur VPS (recommandée)](#option-a--serveur-vps-recommandée)
   - [Option B — Render (plus simple, sans serveur à gérer)](#option-b--render-plus-simple)
5. [Brancher le nom de domaine example.com](#5-brancher-le-nom-de-domaine)
6. [Recevoir les e-mails de commande](#6-recevoir-les-e-mails-de-commande)
7. [Sauvegardes](#7-sauvegardes)
8. [Mettre à jour le site](#8-mettre-à-jour-le-site)
9. [Liste de contrôle avant le lancement](#9-liste-de-contrôle-avant-le-lancement)

---

## 1. Ce que contient le site

**Côté client**
- Accueil, 9 gammes (Automobile, Poids lourds, Motos, Agriculture & Construction, Nautisme, Boîtes & Ponts, Graisses, AdBlue, Liquide de refroidissement) et les **32 produits MIDAN réels** repris du site d'origine : noms, normes, formats, photos, fiches techniques PDF et catalogues PDF
- Moteur « Trouver mon huile » en page d'accueil (gamme + viscosité + technologie)
- Catalogue avec **filtres techniques** (viscosité, technologie, normes ACEA / API / JASO / homologations constructeurs), recherche, tri par prix
- **Comparateur** de 4 produits côte à côte et **fiche technique imprimable / PDF** pour chaque produit
- Guides conseils (viscosité, technologies, vidange)
- Fiche produit : choix du format, normes, utilisation, stock en temps réel, bouton WhatsApp
- Panier, commande en 3 étapes (particulier ou pro avec ICE), frais de livraison selon la ville, livraison offerte dès un montant
- Paiement **à la livraison** ou **par virement**
- Page de remerciement + **suivi de commande** (n° + téléphone)
- Espace Pro (demande de devis), Contact, FAQ, Guide de choix d'huile, CGV, mentions légales, confidentialité
- Adapté mobile, référencement Google (sitemap, données produits)

**Côté administration** (`/admin`)
- Tableau de bord : chiffre d'affaires, commandes à traiter, graphique, alertes de stock, meilleures ventes
- Commandes : filtres par statut, recherche, changement de statut (avec e-mail au client), notes internes, **facture** et **bon de livraison** imprimables, appel / WhatsApp en un clic, export Excel (CSV)
- Produits : création, modification, photos, formats, prix barrés, mise en avant
- Stocks & prix : modification rapide de tout le catalogue sur une seule page
- Catégories, messages et devis, inscrits newsletter
- Paramètres : téléphone, WhatsApp, adresse, frais de livraison, RIB, bandeau d'annonce, mot de passe

**Technique** : Node.js + Express, base de données SQLite (un seul fichier, rien à installer), pages générées côté serveur (rapide et bon pour Google). Sécurisé : mots de passe chiffrés, protection CSRF, limitation des tentatives, en-têtes de sécurité.

> ⚠️ **Les prix sont des estimations.** Le site d'origine les masque (« Connectez-vous pour voir les prix »). Corrigez-les dans *Admin → Stocks & prix* avant l'ouverture. Les stocks aussi sont fictifs. Les **conditions de livraison, frais et retours** sont des valeurs par défaut à valider (*Admin → Paramètres* et pages Livraison / FAQ / CGV).

### Les documents PDF (fiches techniques et catalogues)
Ils sont volumineux (≈150 Mo) et livrés à part dans `petromag-documents.zip`. Dézippez-le **dans le dossier `public/`** du site pour obtenir `public/docs/fiches/` et `public/docs/catalogues/`. Sans ces fichiers, le site fonctionne : les liens « Fiche technique officielle » et « Télécharger » sont simplement remplacés (fiche générée automatiquement / « Sur demande »). Sur un serveur, envoyez ce dossier avec FileZilla.

### Repartir du nouveau catalogue
Si vous avez déjà lancé une ancienne version du site, supprimez le fichier `data/petromag.db` puis relancez `npm start` : le catalogue MIDAN réel est recréé (les commandes de test sont effacées).

---

## 2. Lancer le site sur votre ordinateur

1. Installez **Node.js** (version 20 ou plus) : https://nodejs.org → bouton « LTS ».
2. Ouvrez un terminal dans le dossier du projet (sous Windows : clic droit dans le dossier → « Ouvrir dans le terminal »).
3. Installez les dépendances :
   ```bash
   npm install
   ```
4. Démarrez :
   ```bash
   npm start
   ```
5. Ouvrez http://localhost:3000 dans votre navigateur.

Au premier démarrage, le catalogue est importé et un compte admin est créé :
- **E-mail** : `admin@example.com`
- **Mot de passe** : celui de `ADMIN_PASSWORD` dans `.env`, sinon un mot de passe aléatoire affiché une fois dans la console

👉 Changez-le immédiatement dans *Admin → Paramètres*.

Pour repartir d'un catalogue neuf (efface produits et catégories, garde les commandes) :
```bash
npm run seed -- --force
```

---

## 3. Utiliser l'administration

Allez sur `/admin` (ex. `https://example.com/admin`).

**Traiter une commande, le flux conseillé :**
1. Une commande arrive → statut **Nouvelle** (vous recevez un e-mail si configuré).
2. Vous appelez le client (bouton *Appeler* ou *WhatsApp*) → statut **Confirmée**.
3. Vous préparez le colis → **En préparation**, imprimez le *Bon de livraison*.
4. Remise au livreur → **Expédiée** (mettez le n° de suivi en commentaire).
5. Client livré et payé → **Livrée**.
6. Si le client annule → **Annulée** : le stock est remis automatiquement.

**Ajouter une vraie photo produit** : *Produits* → cliquez le produit → *Photo* → choisir un fichier (carré, fond blanc idéalement) → *Enregistrer*. Sans photo, le site affiche un visuel de bidon MIDAN généré automatiquement.

**Ajouter un autre administrateur** (sur le serveur) :
```bash
npm run create-admin -- collegue@example.com "MotDePasseLong123" "Prénom Nom"
```

---

## 4. Mettre le site en ligne

Il faut un hébergeur capable de faire tourner **Node.js** (un hébergement « mutualisé » classique type cPanel/WordPress ne suffit généralement pas).

| | Option A — VPS | Option B — Render |
|---|---|---|
| Prix | ~5 à 8 €/mois | ~7 $/mois + disque ~1 $ |
| Difficulté | Moyenne (copier-coller de commandes) | Facile (tout se fait sur un site web) |
| Contrôle | Total | Limité |
| Idéal pour | Une vraie entreprise sur la durée | Démarrer vite |

### Option A — Serveur VPS (recommandée)

Fournisseurs : **Hostinger VPS**, **OVHcloud VPS**, **Contabo**, **Hetzner**… Choisissez **Ubuntu 24.04**, 1–2 Go de RAM suffisent.

**Étape 1 — Se connecter au serveur.** Après l'achat, vous recevez une adresse IP et un mot de passe root. Depuis votre ordinateur :
```bash
ssh root@ADRESSE_IP_DU_SERVEUR
```

**Étape 2 — Installer les outils** (copiez-collez ligne par ligne) :
```bash
apt update && apt upgrade -y
```
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
```
```bash
apt install -y nodejs nginx git sqlite3 certbot python3-certbot-nginx
```
```bash
npm install -g pm2
```

**Étape 3 — Envoyer le code sur le serveur.** Le plus simple : mettre le projet sur GitHub (dépôt **privé**), puis :
```bash
adduser petromag
```
```bash
su - petromag
```
```bash
git clone https://github.com/VOTRE-COMPTE/petromag.git app && cd app
```
```bash
npm ci --omit=dev
```

*(Sans GitHub : envoyez le dossier avec FileZilla en SFTP vers `/home/petromag/app`, sans le dossier `node_modules`.)*

**Étape 4 — Configurer.**
```bash
cp .env.example .env
```
```bash
nano .env
```
Remplissez `BASE_URL`, `SESSION_SECRET` (générez-le avec la commande ci-dessous), `ADMIN_EMAIL`, `ADMIN_PASSWORD`. Enregistrez avec `Ctrl+O`, `Entrée`, `Ctrl+X`.
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Étape 5 — Démarrer le site en continu :**
```bash
pm2 start ecosystem.config.js
```
```bash
pm2 save
```
Puis, revenez en root (`exit`) et faites démarrer PM2 automatiquement au redémarrage du serveur :
```bash
pm2 startup systemd -u petromag --hp /home/petromag
```

**Étape 6 — Nginx (fait le lien entre Internet et le site) :**
```bash
cp /home/petromag/app/deploy/nginx-petromag.conf /etc/nginx/sites-available/petromag
```
```bash
ln -s /etc/nginx/sites-available/petromag /etc/nginx/sites-enabled/
```
```bash
nginx -t && systemctl reload nginx
```

**Étape 7 — Pare-feu :**
```bash
ufw allow OpenSSH && ufw allow 'Nginx Full' && ufw enable
```

**Étape 8 — Brancher le domaine** (section 5), puis activer le **HTTPS gratuit** (cadenas) :
```bash
certbot --nginx -d example.com -d www.example.com
```
Le certificat se renouvelle tout seul.

✅ Le site est en ligne. Commandes utiles :
```bash
pm2 logs petromag
```
```bash
pm2 restart petromag
```

### Option B — Render (plus simple)

1. Mettez le projet sur GitHub (dépôt privé).
2. Créez un compte sur https://render.com → **New → Web Service** → choisissez le dépôt.
3. Réglages :
   - Runtime : **Node** · Build command : `npm install` · Start command : `npm start`
   - Instance : **Starter** (le plan gratuit s'endort et n'a pas de disque : vos commandes seraient perdues)
4. Onglet **Disks** → *Add Disk* : chemin `/var/data`, 1 Go.
5. Onglet **Environment** : ajoutez les variables de `.env.example`, avec `DATA_DIR=/var/data` et `NODE_ENV=production`.
6. Déployez. Render donne une adresse `xxx.onrender.com`. Pour le domaine : *Settings → Custom Domains → example.com*, puis suivez les indications DNS affichées. Le HTTPS est automatique.

*(Railway.app fonctionne de la même façon : ajoutez un « Volume » monté sur `/data` et `DATA_DIR=/data`. Le `Dockerfile` fourni marche aussi sur tout hébergeur Docker.)*

---

## 5. Brancher le nom de domaine

Le domaine `example.com` est déjà enregistré. Connectez-vous chez le **bureau d'enregistrement** où il a été acheté (là où vous payez son renouvellement) et ouvrez la **zone DNS** :

| Type | Nom | Valeur |
|---|---|---|
| A | `@` | adresse IP de votre VPS |
| A | `www` | adresse IP de votre VPS |

*(Pour Render : utilisez les valeurs qu'affiche Render.)*

La propagation prend de quelques minutes à 24 h. Vérifiez sur https://dnschecker.org.

> ⚠️ Si `example.com` héberge déjà des **e-mails** (contact@example.com), ne touchez **pas** aux enregistrements **MX** : modifiez seulement les lignes **A**. Le site actuel sera remplacé par le nouveau dès le changement.

---

## 6. Recevoir les e-mails de commande

Sans configuration, le site fonctionne mais n'envoie pas d'e-mails (les commandes restent visibles dans l'admin). Pour être prévenu à chaque commande et envoyer la confirmation au client, remplissez dans `.env` :

- **Avec la messagerie de votre hébergeur** (ex. contact@example.com) : récupérez le « serveur SMTP sortant », le port (465 ou 587), l'identifiant et le mot de passe dans l'espace client.
- **Avec Gmail / Google Workspace** : `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, et un **mot de passe d'application** (Compte Google → Sécurité → Validation en 2 étapes → Mots de passe des applications).
- Pour un volume important : **Brevo** (ex-Sendinblue), offre gratuite de 300 e-mails/jour.

Redémarrez ensuite (`pm2 restart petromag`). Testez en passant une commande avec votre propre e-mail.

---

## 7. Sauvegardes

Toutes les données (commandes, produits, photos) sont dans le dossier `data/`. **Sauvegardez-le.**

Sur le VPS, sauvegarde automatique chaque nuit à 3 h (en tant que `petromag`) :
```bash
crontab -e
```
Ajoutez la ligne :
```
0 3 * * * /home/petromag/app/deploy/backup.sh >> /home/petromag/backup.log 2>&1
```
Copiez de temps en temps le dossier `~/backups` sur votre ordinateur ou un Drive (FileZilla). Activez aussi les « snapshots » proposés par votre hébergeur VPS.

---

## 8. Mettre à jour le site

Après une modification du code (sur GitHub) :
```bash
cd ~/app && git pull && npm ci --omit=dev && pm2 restart petromag
```
Les données ne sont jamais touchées par une mise à jour.

---

## 9. Liste de contrôle avant le lancement

- [ ] Changer le mot de passe admin (ou mettre le vôtre dans `.env` avant le premier démarrage)
- [ ] Mettre les **vrais prix** et **stocks** (*Admin → Stocks & prix*)
- [ ] Vérifier les normes / descriptions avec vos fiches techniques
- [ ] Ajouter les **photos** réelles des produits
- [ ] *Admin → Paramètres* : adresse exacte, numéro **WhatsApp**, horaires, **RIB**, frais de livraison
- [ ] Compléter les **mentions légales** (RC, ICE, IF, capital) et faire relire les **CGV**
- [ ] Remplacer les liens Facebook / Instagram / LinkedIn (`views/partials/bottom.ejs`)
- [ ] Configurer les e-mails et passer une commande test
- [ ] HTTPS actif (cadenas) et `BASE_URL` en `https://`
- [ ] Déclarer le site sur **Google Search Console** et y envoyer `https://example.com/sitemap.xml`
- [ ] Créer la fiche **Google Business Profile** de l'entreprise
- [ ] Déclaration du traitement des données clients auprès de la **CNDP** (loi 09-08)
- [ ] Sauvegardes automatiques en place

---

### Structure du projet
```
server.js              Démarrage du serveur
src/db.js              Base de données (tables, paramètres par défaut)
src/seed-data.js       Catalogue initial MIDAN (catégories, produits, prix)
src/routes/shop.js     Boutique : catalogue, panier, commande, suivi, contact
src/routes/admin.js    Administration
src/product-image.js   Visuels produits automatiques
views/                 Pages (modèles EJS)
public/                CSS, JavaScript, images
data/                  Base SQLite + photos envoyées (à sauvegarder !)
deploy/                Configuration Nginx et script de sauvegarde
```

---

## 10. Visuels et vidéo générés (version 6)

- **Vidéo d'accueil** : `public/video/hero.mp4` (12 s, en boucle, ~1,3 Mo) + image de secours `hero-poster.jpg`. Elle ne se lance pas si le visiteur a activé « réduire les animations » ou le mode économie de données.
- **Visuels des gammes** : `public/img/universes/<gamme>.webp` (un par catégorie) + `band.webp` (fond des bandeaux). Les photos des produits ne sont pas concernées.
- Tous ces fichiers sont **générés par code** (liquide animé, rendu 3D simulé) avec les scripts du dossier `tools/` (Python + numpy + Pillow + ffmpeg). Ce n'est pas de la vidéo filmée : si vous disposez de vraies photos ou d'une vidéo tournée, il suffit de **remplacer le fichier du même nom** (même format) — rien d'autre à modifier.
- Pour régénérer : `cd tools && python3 stills.py` (visuels) ou `python3 video.py out/hero.mp4` (vidéo), puis copier les fichiers dans `public/`.
- Pages ajoutées : `/categorie/<gamme>` (page « univers » avec guide, produits et FAQ) et `/choisir-mon-huile` (guide en questions). Les textes sont dans `src/universes.js`.
