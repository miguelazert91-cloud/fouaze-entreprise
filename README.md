# 🚀 Fouaze Entreprise - Plateforme Complète

## 📋 Description

Fouaze Entreprise est une plateforme web complète spécialisée dans :
- **Trading de cryptomonnaies** avec interface avancée
- **Création et vente de jeux vidéo**
- **Design de logos et identité visuelle**
- **Ingénierie en Intelligence Artificielle**

## 🌟 Fonctionnalités Principales

### 💰 Trading Crypto
- Interface de trading en temps réel
- Prix des cryptomonnaies simulés
- Historique des transactions
- Gestion de portefeuille
- Notifications en temps réel

### 🎮 Jeux Vidéo
- Boutique de jeux intégrée
- Système d'achat et téléchargement
- Bibliothèque personnelle
- Catégories variées (Simulation, Stratégie, Créatif)

### 🎨 Design de Logos
- Formulaire de commande détaillé
- Calcul automatique des prix
- Suivi des commandes
- Système de notifications

### 🤖 Intelligence Artificielle
- Services ML, NLP, Vision par ordinateur
- Calculs automatiques des coûts
- Système de consultation
- Expertises personnalisées

### 👥 Système d'Utilisateurs
- Authentification sécurisée (JWT)
- Trois types de comptes : Client, Trader, Admin
- Interface administrateur complète
- Panels personnalisés par type d'utilisateur

### 🔒 Sécurité
- Hachage bcrypt des mots de passe
- Rate limiting
- Validation des données
- Logs complets
- HTTPS et Helmet.js

## 🛠️ Technologies Utilisées

### Frontend
- **HTML5** - Structure moderne
- **CSS3** - Design responsive avec animations
- **JavaScript ES6+** - Logique interactive
- **Font Awesome** - Icônes professionnelles

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **MongoDB** - Base de données NoSQL
- **Mongoose** - ODM MongoDB

### Sécurité & Authentification
- **JWT** - Tokens d'authentification
- **bcryptjs** - Hachage des mots de passe
- **Helmet** - Protection des headers HTTP
- **CORS** - Configuration de sécurité

### Notifications & Emails
- **Nodemailer** - Envoi d'emails
- **Socket.io** - Communication en temps réel
- **Winston** - Logs avancés

### Autres
- **Multer** - Upload de fichiers
- **Node-cron** - Tâches programmées
- **Express-validator** - Validation des données

## 📁 Architecture du Projet

```
fouaze-entreprise/
├── index.html              # Page principale
├── package.json            # Dépendances Node.js
├── server.js               # Serveur principal
├── .env.example            # Configuration d'environnement
├── README.md               # Documentation
├── css/
│   └── styles.css          # Styles CSS complets
├── js/
│   └── app.js              # Logique JavaScript frontend
├── uploads/                # Fichiers uploadés
├── logs/                   # Logs d'application
└── downloads/              # Téléchargements de jeux
```

## 🚀 Installation et Démarrage

### Prérequis
- Node.js >= 16.0.0
- npm >= 8.0.0
- MongoDB (local ou Atlas)

### 1. Cloner le projet
```bash
git clone https://github.com/votre-username/fouaze-entreprise.git
cd fouaze-entreprise
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Configuration
```bash
# Copier le fichier d'exemple
cp .env.example .env

# Éditer .env avec vos valeurs
nano .env
```

### 4. Démarrer MongoDB
```bash
# Option 1: MongoDB local
mongod

# Option 2: MongoDB Atlas (dans .env)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fouaze-entreprise
```

### 5. Démarrer le serveur
```bash
# Développement
npm run dev

# Production
npm start
```

### 6. Accéder au site
Ouvrir http://localhost:3001 dans votre navigateur.

## 📊 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/profile` - Profil utilisateur

### Cryptomonnaies
- `GET /api/crypto/prices` - Prix des cryptos
- `POST /api/crypto/trade` - Exécuter un trade

### Jeux
- `GET /api/games` - Liste des jeux
- `POST /api/games/purchase` - Acheter un jeu

### Design
- `POST /api/design/order` - Commander un logo

### IA
- `POST /api/ai/consultation` - Demande de consultation

### Contact
- `POST /api/contact` - Envoyer un message

### Admin (admin uniquement)
- `GET /api/admin/users` - Liste des utilisateurs
- `GET /api/admin/stats` - Statistiques

## 👤 Types d'Utilisateurs

### 🔰 Client
- Navigation sur le site
- Achat de jeux
- Commande de logos
- Consultation IA
- Historique personnel

### 💹 Trader
- Toutes les fonctionnalités client
- Panel de trading avancé
- Gestion de portefeuille
- Statistiques de trading

### ⚙️ Administrateur
- Toutes les fonctionnalités
- Panel d'administration
- Gestion des utilisateurs
- Statistiques globales
- Modération des contenus

## 🛡️ Sécurité

### Authentification
- Tokens JWT sécurisés
- Hachage bcrypt (12 rounds)
- Sessions configurables

### Protection
- Rate limiting (100 req/15min)
- Validation stricte des données
- Headers de sécurité (Helmet)
- CORS configuré

### Données
- Chiffrement des mots de passe
- Validation côté client et serveur
- Logs d'audit complets

## 📧 Configuration Email

### Gmail (Recommandé)
1. Activer la vérification en 2 étapes
2. Générer un mot de passe d'application
3. Utiliser ce mot de passe dans `SMTP_PASS`

### Autres providers
Configurez selon la documentation de votre provider :
- Outlook : `smtp-mail.outlook.com`
- Yahoo : `smtp.mail.yahoo.com`

## 🔧 Configuration Avancée

### Base de données
```javascript
// MongoDB local
MONGODB_URI=mongodb://localhost:27017/fouaze-entreprise

// MongoDB Atlas
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/fouaze-entreprise
```

### JWT
```javascript
// Générez une clé sécurisée
JWT_SECRET=votre-cle-secrete-256-bits

// Durée de validité
JWT_EXPIRES_IN=7d
```

### APIs Externes (Optionnel)
```javascript
// Pour les prix crypto réels
COINGECKO_API_KEY=your-api-key

// Pour les paiements
STRIPE_SECRET_KEY=sk_test_your_key
```

## 📱 Responsive Design

Le site s'adapte automatiquement sur :
- 🖥️ Desktop (1920px+)
- 💻 Laptop (1024px+)
- 📱 Tablet (768px+)
- 📱 Mobile (480px+)

## 🌐 WebSockets

Les communications en temps réel incluent :
- Prix crypto mis à jour
- Notifications de trades
- Messages système
- Statut en ligne des utilisateurs

## 📊 Monitoring et Logs

### Logs
- `logs/combined.log` - Tous les événements
- `logs/error.log` - Erreurs uniquement

### Métriques
- Utilisateurs connectés
- Trades exécutés
- Commandes reçues
- Performance serveur

## 🚨 Dépannage

### Erreurs communes

**Port déjà utilisé**
```bash
# Tuer le processus sur le port 3001
npx kill-port 3001
```

**MongoDB non accessible**
```bash
# Vérifier le statut
sudo systemctl status mongod

# Redémarrer MongoDB
sudo systemctl restart mongod
```

**Erreur de connexion email**
- Vérifier SMTP_USER et SMTP_PASS
- Tester avec un provider différent
- Vérifier les paramètres de sécurité

## 📈 Extensions Possibles

### Phase 2
- [ ] Paiements réels (Stripe, PayPal)
- [ ] API crypto réelles (CoinGecko)
- [ ] Application mobile React Native
- [ ] Chat en direct
- [ ] Système de parrainage

### Phase 3
- [ ] API de machine learning
- [ ] Marketplace de jeux
- [ ] Système de reviews
- [ ] Programme de fidélité
- [ ] Multilingue (FR, EN, ES)

## 📞 Support

### Contact
- 📱 **Téléphones** : +237 671 808 280 / +237 691 434 692
- 📧 **Email** : fouazemiguel8@gmail.com
- 💳 **Compte** : 4834560063522319

### Heures d'ouverture
- 🕐 **Lundi - Vendredi** : 8h00 - 18h00
- 🕐 **Samedi** : 9h00 - 15h00
- 🕐 **Dimanche** : Urgence uniquement

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier LICENSE pour plus de détails.

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Commit vos changements (`git commit -am 'Ajouter nouvelle fonctionnalité'`)
4. Push vers la branche (`git push origin feature/nouvelle-fonctionnalite`)
5. Ouvrir une Pull Request

## 📝 Changelog

### Version 1.0.0 (2025-01-01)
- ✅ Interface utilisateur complète
- ✅ Système d'authentification
- ✅ Trading crypto simulé
- ✅ Boutique de jeux
- ✅ Commandes de logos
- ✅ Consultations IA
- ✅ Panel administrateur
- ✅ Emails automatiques
- ✅ WebSockets en temps réel
- ✅ Documentation complète

---

## 🎯 Démarrage Rapide

```bash
# Installation en 3 étapes
npm install
cp .env.example .env
npm start
```

**🎉 Votre plateforme Fouaze Entreprise est prête !**

Accédez à http://localhost:3001 et commencez à explorer toutes les fonctionnalités.

---

**Développé avec ❤️ par l'équipe Fouaze Entreprise**