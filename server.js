// Fouaze Entreprise - Serveur Principal
// Backend complet avec Node.js et Express

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const nodemailer = require('nodemailer');
const socketIo = require('socket.io');
const cron = require('node-cron');
const winston = require('winston');
require('dotenv').config();

// Configuration du logger
const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),
    transports: [
        new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
        new winston.transports.File({ filename: 'logs/combined.log' }),
        new winston.transports.Console({
            format: winston.format.simple()
        })
    ]
});

// Configuration Express
const app = express();
const server = require('http').createServer(app);
const io = socketIo(server, {
    cors: {
        origin: process.env.CLIENT_URL || "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});

// Configuration de sécurité
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "wss:", "ws:"]
        }
    }
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limite chaque IP à 100 requêtes par fenêtre
    message: 'Trop de requêtes depuis cette IP, veuillez réessayer plus tard.',
    standardHeaders: true,
    legacyHeaders: false
});
app.use('/api/', limiter);

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static('public'));

// Configuration de la base de données MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fouaze-entreprise', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

mongoose.connection.on('connected', () => {
    logger.info('Connecté à MongoDB');
});

mongoose.connection.on('error', (err) => {
    logger.error('Erreur MongoDB:', err);
});

// Modèles de données
const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    type: { type: String, enum: ['client', 'trader', 'admin'], default: 'client' },
    phone: String,
    isVerified: { type: Boolean, default: false },
    portfolio: [{
        crypto: String,
        amount: Number,
        averagePrice: Number
    }],
    tradeHistory: [{
        type: String, // 'buy' or 'sell'
        crypto: String,
        amount: Number,
        price: Number,
        timestamp: { type: Date, default: Date.now },
        status: { type: String, default: 'completed' }
    }],
    gameLibrary: [{
        gameId: String,
        gameName: String,
        purchaseDate: { type: Date, default: Date.now },
        downloadUrl: String
    }],
    logoOrders: [{
        companyName: String,
        industry: String,
        description: String,
        status: { type: String, default: 'pending' },
        orderDate: { type: Date, default: Date.now },
        price: Number,
        files: [String]
    }],
    aiConsultations: [{
        projectName: String,
        service: String,
        description: String,
        status: { type: String, default: 'pending' },
        consultationDate: { type: Date, default: Date.now },
        estimatedCost: Number
    }],
    createdAt: { type: Date, default: Date.now },
    lastLogin: Date
});

const CryptoPriceSchema = new mongoose.Schema({
    symbol: { type: String, required: true },
    name: String,
    price: { type: Number, required: true },
    change24h: Number,
    volume: Number,
    marketCap: Number,
    lastUpdated: { type: Date, default: Date.now }
});

const GameSchema = new mongoose.Schema({
    gameId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: String,
    price: { type: Number, required: true },
    category: String,
    image: String,
    downloadUrl: String,
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

const LogoOrderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    companyName: String,
    industry: String,
    description: String,
    status: { type: String, default: 'pending' },
    price: { type: Number, default: 0 },
    files: [String],
    notes: String,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const AIConsultationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    projectName: String,
    service: String,
    description: String,
    status: { type: String, default: 'pending' },
    estimatedCost: Number,
    consultationNotes: String,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const ContactSchema = new mongoose.Schema({
    name: String,
    email: String,
    service: String,
    message: String,
    status: { type: String, default: 'new' },
    createdAt: { type: Date, default: Date.now },
    replied: { type: Boolean, default: false }
});

// Modèles
const User = mongoose.model('User', UserSchema);
const CryptoPrice = mongoose.model('CryptoPrice', CryptoPriceSchema);
const Game = mongoose.model('Game', GameSchema);
const LogoOrder = mongoose.model('LogoOrder', LogoOrderSchema);
const AIConsultation = mongoose.model('AIConsultation', AIConsultationSchema);
const Contact = mongoose.model('Contact', ContactSchema);

// Configuration du transporteur d'email
const transporter = nodemailer.createTransporter({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER || 'fouazemiguel8@gmail.com',
        pass: process.env.SMTP_PASS || 'your-app-password'
    }
});

// Middleware d'authentification
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Token d\'accès requis' });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'fouaze-entreprise-secret', (err, user) => {
        if (err) {
            logger.error('Token verification failed:', err);
            return res.status(403).json({ error: 'Token invalide' });
        }
        req.user = user;
        next();
    });
};

// Middleware d'autorisation admin
const requireAdmin = (req, res, next) => {
    if (req.user.type !== 'admin') {
        return res.status(403).json({ error: 'Accès administrateur requis' });
    }
    next();
};

// Routes d'authentification
app.post('/api/auth/register', [
    body('name').trim().isLength({ min: 2 }).withMessage('Nom invalide'),
    body('email').isEmail().withMessage('Email invalide'),
    body('password').isLength({ min: 6 }).withMessage('Mot de passe trop court'),
    body('type').isIn(['client', 'trader', 'admin']).withMessage('Type de compte invalide')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, email, password, type } = req.body;

        // Vérifier si l'utilisateur existe déjà
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email déjà utilisé' });
        }

        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(password, 12);

        // Créer l'utilisateur
        const user = new User({
            name,
            email,
            password: hashedPassword,
            type,
            isVerified: false
        });

        await user.save();

        // Générer le token JWT
        const token = jwt.sign(
            { id: user._id, email: user.email, type: user.type },
            process.env.JWT_SECRET || 'fouaze-entreprise-secret',
            { expiresIn: '7d' }
        );

        logger.info(`Nouvel utilisateur créé: ${email}`);

        res.status(201).json({
            message: 'Utilisateur créé avec succès',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                type: user.type
            }
        });

    } catch (error) {
        logger.error('Erreur lors de l\'inscription:', error);
        res.status(500).json({ error: 'Erreur interne du serveur' });
    }
});

app.post('/api/auth/login', [
    body('email').isEmail().withMessage('Email invalide'),
    body('password').notEmpty().withMessage('Mot de passe requis')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, password } = req.body;

        // Trouver l'utilisateur
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
        }

        // Vérifier le mot de passe
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
        }

        // Mettre à jour la dernière connexion
        user.lastLogin = new Date();
        await user.save();

        // Générer le token JWT
        const token = jwt.sign(
            { id: user._id, email: user.email, type: user.type },
            process.env.JWT_SECRET || 'fouaze-entreprise-secret',
            { expiresIn: '7d' }
        );

        logger.info(`Utilisateur connecté: ${email}`);

        res.json({
            message: 'Connexion réussie',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                type: user.type
            }
        });

    } catch (error) {
        logger.error('Erreur lors de la connexion:', error);
        res.status(500).json({ error: 'Erreur interne du serveur' });
    }
});

app.get('/api/auth/profile', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ error: 'Utilisateur non trouvé' });
        }

        res.json({ user });
    } catch (error) {
        logger.error('Erreur lors de la récupération du profil:', error);
        res.status(500).json({ error: 'Erreur interne du serveur' });
    }
});

// Routes des cryptomonnaies
app.get('/api/crypto/prices', async (req, res) => {
    try {
        // Récupérer les prix depuis la base de données
        const prices = await CryptoPrice.find().sort({ lastUpdated: -1 }).limit(10);
        res.json({ prices });
    } catch (error) {
        logger.error('Erreur lors de la récupération des prix crypto:', error);
        res.status(500).json({ error: 'Erreur interne du serveur' });
    }
});

app.post('/api/crypto/trade', authenticateToken, [
    body('type').isIn(['buy', 'sell']).withMessage('Type de trade invalide'),
    body('crypto').notEmpty().withMessage('Cryptomonnaie requise'),
    body('amount').isFloat({ min: 0.01 }).withMessage('Montant invalide')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { type, crypto, amount } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ error: 'Utilisateur non trouvé' });
        }

        // Obtenir le prix actuel (simulation)
        const currentPrice = await getCurrentCryptoPrice(crypto);
        
        // Créer l'enregistrement de trade
        const trade = {
            type,
            crypto,
            amount,
            price: currentPrice,
            timestamp: new Date(),
            status: 'completed'
        };

        // Ajouter au historique de l'utilisateur
        user.tradeHistory.unshift(trade);
        
        // Mettre à jour le portfolio
        const existingHolding = user.portfolio.find(p => p.crypto === crypto);
        if (existingHolding) {
            if (type === 'buy') {
                const totalValue = existingHolding.amount * existingHolding.averagePrice + amount * currentPrice;
                const totalAmount = existingHolding.amount + amount;
                existingHolding.averagePrice = totalValue / totalAmount;
                existingHolding.amount = totalAmount;
            } else {
                existingHolding.amount = Math.max(0, existingHolding.amount - amount);
            }
        } else if (type === 'buy') {
            user.portfolio.push({
                crypto,
                amount,
                averagePrice: currentPrice
            });
        }

        await user.save();

        // Émettre l'événement via WebSocket
        io.emit('tradeExecuted', {
            user: user.name,
            trade,
            userId: user._id
        });

        logger.info(`Trade exécuté: ${type} ${amount} ${crypto} par ${user.email}`);

        res.json({
            message: 'Trade exécuté avec succès',
            trade,
            portfolio: user.portfolio
        });

    } catch (error) {
        logger.error('Erreur lors du trade:', error);
        res.status(500).json({ error: 'Erreur interne du serveur' });
    }
});

async function getCurrentCryptoPrice(crypto) {
    // Simulation - en production, utiliser une API réelle
    const mockPrices = {
        'BTC': 43250.00,
        'ETH': 2580.00,
        'ADA': 0.45,
        'SOL': 95.30,
        'DOT': 7.45
    };
    
    // Ajouter une variation aléatoire
    const basePrice = mockPrices[crypto] || 100;
    const variation = (Math.random() - 0.5) * 0.1; // ±5%
    return basePrice * (1 + variation);
}

// Routes des jeux
app.get('/api/games', async (req, res) => {
    try {
        const games = await Game.find({ isActive: true });
        res.json({ games });
    } catch (error) {
        logger.error('Erreur lors de la récupération des jeux:', error);
        res.status(500).json({ error: 'Erreur interne du serveur' });
    }
});

app.post('/api/games/purchase', authenticateToken, [
    body('gameId').notEmpty().withMessage('ID du jeu requis')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { gameId } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ error: 'Utilisateur non trouvé' });
        }

        const game = await Game.findOne({ gameId, isActive: true });
        if (!game) {
            return res.status(404).json({ error: 'Jeu non trouvé' });
        }

        // Vérifier si l'utilisateur possède déjà le jeu
        const alreadyOwned = user.gameLibrary.find(g => g.gameId === gameId);
        if (alreadyOwned) {
            return res.status(400).json({ error: 'Jeu déjà possédé' });
        }

        // Créer l'achat
        const purchase = {
            gameId: game.gameId,
            gameName: game.name,
            purchaseDate: new Date(),
            downloadUrl: game.downloadUrl || `/downloads/${game.gameId}`
        };

        user.gameLibrary.unshift(purchase);
        await user.save();

        // Envoyer un email de confirmation
        try {
            await transporter.sendMail({
                from: 'noreply@fouaze-entreprise.com',
                to: user.email,
                subject: `Achat confirmé: ${game.name}`,
                html: `
                    <h2>Merci pour votre achat!</h2>
                    <p>Vous avez acheté: <strong>${game.name}</strong></p>
                    <p>Prix: ${game.price}€</p>
                    <p>Vous pouvez maintenant télécharger votre jeu depuis votre bibliothèque.</p>
                    <p>Cordialement,<br>L'équipe Fouaze Entreprise</p>
                `
            });
        } catch (emailError) {
            logger.error('Erreur email:', emailError);
        }

        logger.info(`Jeu acheté: ${game.name} par ${user.email}`);

        res.json({
            message: 'Achat réussi',
            purchase,
            gameLibrary: user.gameLibrary
        });

    } catch (error) {
        logger.error('Erreur lors de l\'achat:', error);
        res.status(500).json({ error: 'Erreur interne du serveur' });
    }
});

// Routes de design de logos
app.post('/api/design/order', authenticateToken, [
    body('companyName').trim().isLength({ min: 2 }).withMessage('Nom d\'entreprise requis'),
    body('industry').notEmpty().withMessage('Secteur requis'),
    body('description').trim().isLength({ min: 10 }).withMessage('Description trop courte')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { companyName, industry, description } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ error: 'Utilisateur non trouvé' });
        }

        // Calculer le prix basé sur le type d'entreprise
        const basePrice = 50; // Prix de base en EUR
        const industryMultipliers = {
            'tech': 1.2,
            'finance': 1.5,
            'health': 1.3,
            'education': 1.0,
            'other': 1.0
        };

        const multiplier = industryMultipliers[industry] || 1.0;
        const estimatedPrice = basePrice * multiplier;

        // Créer la commande
        const logoOrder = new LogoOrder({
            userId: user._id,
            companyName,
            industry,
            description,
            price: estimatedPrice,
            status: 'pending'
        });

        await logoOrder.save();

        // Ajouter à l'utilisateur
        user.logoOrders.unshift({
            companyName,
            industry,
            description,
            status: 'pending',
            price: estimatedPrice
        });

        await user.save();

        // Envoyer un email de confirmation
        try {
            await transporter.sendMail({
                from: 'noreply@fouaze-entreprise.com',
                to: user.email,
                subject: 'Commande de logo reçue',
                html: `
                    <h2>Commande reçue!</h2>
                    <p>Nous avons reçu votre commande pour le logo de <strong>${companyName}</strong></p>
                    <p>Prix estimé: ${estimatedPrice}€</p>
                    <p>Nous vous contacterons avec des propositions dans les 48h.</p>
                    <p>Cordialement,<br>L'équipe Fouaze Entreprise</p>
                `
            });
        } catch (emailError) {
            logger.error('Erreur email:', emailError);
        }

        logger.info(`Commande logo: ${companyName} par ${user.email}`);

        res.json({
            message: 'Commande envoyée avec succès',
            order: {
                id: logoOrder._id,
                companyName,
                industry,
                description,
                estimatedPrice,
                status: 'pending'
            }
        });

    } catch (error) {
        logger.error('Erreur lors de la commande logo:', error);
        res.status(500).json({ error: 'Erreur interne du serveur' });
    }
});

// Routes des consultations IA
app.post('/api/ai/consultation', authenticateToken, [
    body('projectName').trim().isLength({ min: 2 }).withMessage('Nom du projet requis'),
    body('service').isIn(['ml', 'nlp', 'cv', 'custom']).withMessage('Service IA invalide'),
    body('description').trim().isLength({ min: 20 }).withMessage('Description trop courte')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { projectName, service, description } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ error: 'Utilisateur non trouvé' });
        }

        // Calculer le coût estimé
        const servicePrices = {
            'ml': { base: 500, complexity: 1.5 },
            'nlp': { base: 800, complexity: 2.0 },
            'cv': { base: 600, complexity: 1.8 },
            'custom': { base: 1000, complexity: 2.5 }
        };

        const serviceInfo = servicePrices[service];
        const estimatedCost = serviceInfo.base * serviceInfo.complexity;

        // Créer la consultation
        const consultation = new AIConsultation({
            userId: user._id,
            projectName,
            service,
            description,
            estimatedCost,
            status: 'pending'
        });

        await consultation.save();

        // Ajouter à l'utilisateur
        user.aiConsultations.unshift({
            projectName,
            service,
            description,
            estimatedCost,
            status: 'pending'
        });

        await user.save();

        // Envoyer un email de confirmation
        try {
            await transporter.sendMail({
                from: 'noreply@fouaze-entreprise.com',
                to: user.email,
                subject: 'Demande de consultation IA reçue',
                html: `
                    <h2>Demande reçue!</h2>
                    <p>Nous avons reçu votre demande de consultation IA pour le projet <strong>${projectName}</strong></p>
                    <p>Service: ${getServiceName(service)}</p>
                    <p>Coût estimé: ${estimatedCost}€</p>
                    <p>Nos experts vous contacteront dans les 24h pour discuter de votre projet.</p>
                    <p>Cordialement,<br>L'équipe Fouaze Entreprise</p>
                `
            });
        } catch (emailError) {
            logger.error('Erreur email:', emailError);
        }

        logger.info(`Consultation IA: ${projectName} par ${user.email}`);

        res.json({
            message: 'Demande de consultation envoyée',
            consultation: {
                id: consultation._id,
                projectName,
                service: getServiceName(service),
                estimatedCost,
                status: 'pending'
            }
        });

    } catch (error) {
        logger.error('Erreur lors de la consultation IA:', error);
        res.status(500).json({ error: 'Erreur interne du serveur' });
    }
});

function getServiceName(service) {
    const serviceNames = {
        'ml': 'Machine Learning',
        'nlp': 'Traitement du Langage',
        'cv': 'Vision par Ordinateur',
        'custom': 'Solution Personnalisée'
    };
    return serviceNames[service] || service;
}

// Route de contact
app.post('/api/contact', [
    body('name').trim().isLength({ min: 2 }).withMessage('Nom invalide'),
    body('email').isEmail().withMessage('Email invalide'),
    body('service').notEmpty().withMessage('Service requis'),
    body('message').trim().isLength({ min: 10 }).withMessage('Message trop court')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, email, service, message } = req.body;

        // Sauvegarder le contact
        const contact = new Contact({
            name,
            email,
            service,
            message
        });

        await contact.save();

        // Envoyer un email à l'équipe
        try {
            await transporter.sendMail({
                from: 'noreply@fouaze-entreprise.com',
                to: process.env.ADMIN_EMAIL || 'fouazemiguel8@gmail.com',
                subject: `Nouveau contact: ${service}`,
                html: `
                    <h2>Nouveau message de contact</h2>
                    <p><strong>Nom:</strong> ${name}</p>
                    <p><strong>Email:</strong> ${email}</p>
                    <p><strong>Service:</strong> ${service}</p>
                    <p><strong>Message:</strong></p>
                    <p>${message}</p>
                `
            });
        } catch (emailError) {
            logger.error('Erreur email admin:', emailError);
        }

        // Envoyer un email de confirmation au client
        try {
            await transporter.sendMail({
                from: 'noreply@fouaze-entreprise.com',
                to: email,
                subject: 'Message reçu - Fouaze Entreprise',
                html: `
                    <h2>Merci pour votre message!</h2>
                    <p>Nous avons bien reçu votre demande concernant <strong>${service}</strong></p>
                    <p>Notre équipe vous contactera dans les plus brefs délais.</p>
                    <p>Cordialement,<br>L'équipe Fouaze Entreprise</p>
                `
            });
        } catch (emailError) {
            logger.error('Erreur email client:', emailError);
        }

        logger.info(`Nouveau contact: ${email} - ${service}`);

        res.json({
            message: 'Message envoyé avec succès. Nous vous répondrons bientôt!'
        });

    } catch (error) {
        logger.error('Erreur lors de l\'envoi du contact:', error);
        res.status(500).json({ error: 'Erreur interne du serveur' });
    }
});

// Routes admin
app.get('/api/admin/users', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json({ users });
    } catch (error) {
        logger.error('Erreur récupération utilisateurs:', error);
        res.status(500).json({ error: 'Erreur interne du serveur' });
    }
});

app.get('/api/admin/stats', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const [userCount, tradeCount, gameSales, logoOrders, aiConsultations] = await Promise.all([
            User.countDocuments(),
            User.aggregate([{ $unwind: '$tradeHistory' }]).then(result => result.length),
            User.aggregate([{ $unwind: '$gameLibrary' }]).then(result => result.length),
            LogoOrder.countDocuments(),
            AIConsultation.countDocuments()
        ]);

        const stats = {
            users: userCount,
            trades: tradeCount,
            games: gameSales,
            logos: logoOrders,
            ai: aiConsultations
        };

        res.json({ stats });
    } catch (error) {
        logger.error('Erreur récupération stats:', error);
        res.status(500).json({ error: 'Erreur interne du serveur' });
    }
});

// WebSocket pour les mises à jour en temps réel
io.on('connection', (socket) => {
    logger.info(`Client connecté: ${socket.id}`);

    socket.on('joinUserRoom', (userId) => {
        socket.join(`user_${userId}`);
        logger.info(`Utilisateur ${userId} a rejoint sa salle`);
    });

    socket.on('disconnect', () => {
        logger.info(`Client déconnecté: ${socket.id}`);
    });
});

// Mise à jour automatique des prix crypto (toutes les 30 secondes)
cron.schedule('*/30 * * * * *', async () => {
    try {
        const cryptos = ['BTC', 'ETH', 'ADA', 'SOL', 'DOT'];
        
        for (const crypto of cryptos) {
            const price = getCurrentCryptoPrice(crypto);
            
            await CryptoPrice.findOneAndUpdate(
                { symbol: crypto },
                {
                    price: price,
                    lastUpdated: new Date(),
                    change24h: (Math.random() - 0.5) * 10 // Variation aléatoire
                },
                { upsert: true }
            );
        }

        // Émettre les nouveaux prix via WebSocket
        const updatedPrices = await CryptoPrice.find();
        io.emit('cryptoPricesUpdated', updatedPrices);

    } catch (error) {
        logger.error('Erreur mise à jour prix crypto:', error);
    }
});

// Initialisation des données de base
async function initializeData() {
    try {
        // Jeux par défaut
        const defaultGames = [
            {
                gameId: 'crypto-tycoon',
                name: 'Cryptocurrency Tycoon',
                description: 'Jeu de simulation de trading crypto',
                price: 29.99,
                category: 'Simulation',
                downloadUrl: '/downloads/crypto-tycoon.zip'
            },
            {
                gameId: 'ia-battle',
                name: 'IA Battle',
                description: 'Combat stratégique contre l\'IA',
                price: 19.99,
                category: 'Stratégie',
                downloadUrl: '/downloads/ia-battle.zip'
            },
            {
                gameId: 'logo-designer',
                name: 'Logo Designer',
                description: 'Créez et vendez vos designs',
                price: 39.99,
                category: 'Créatif',
                downloadUrl: '/downloads/logo-designer.zip'
            }
        ];

        for (const game of defaultGames) {
            await Game.findOneAndUpdate(
                { gameId: game.gameId },
                game,
                { upsert: true }
            );
        }

        logger.log('Données initialisées avec succès');

    } catch (error) {
        logger.error('Erreur initialisation données:', error);
    }
}

// Gestion des erreurs globales
app.use((err, req, res, next) => {
    logger.error('Erreur non gérée:', err);
    res.status(500).json({ error: 'Erreur interne du serveur' });
});

// Routes 404
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route non trouvée' });
});

// Démarrage du serveur
const PORT = process.env.PORT || 3001;

server.listen(PORT, async () => {
    logger.info(`🚀 Serveur Fouaze Entreprise démarré sur le port ${PORT}`);
    
    // Initialiser les données
    await initializeData();
    
    console.log(`
╔════════════════════════════════════════════════════════════════╗
║                    FOUAZE ENTREPRISE                           ║
║                 🚀 Serveur Démarré 🚀                           ║
║                                                                 ║
║  📡 URL: http://localhost:${PORT}                               ║
║  📊 Admin Panel: /api/admin/stats                               ║
║  🔒 Auth: /api/auth/login                                       ║
║  💰 Crypto: /api/crypto/prices                                  ║
║  🎮 Games: /api/games                                           ║
║  🎨 Design: /api/design/order                                   ║
║  🤖 IA: /api/ai/consultation                                    ║
║  📧 Contact: /api/contact                                       ║
║                                                                 ║
║  📱 Support: +237 671 808 280 / +237 691 434 692               ║
║  📧 Email: fouazemiguel8@gmail.com                               ║
╚════════════════════════════════════════════════════════════════╝
    `);
});

// Gestion propre de l'arrêt
process.on('SIGTERM', () => {
    logger.info('Réception SIGTERM, arrêt propre du serveur...');
    server.close(() => {
        mongoose.connection.close();
        process.exit(0);
    });
});

module.exports = { app, server, io };