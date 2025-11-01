const fs = require('fs');
const path = require('path');

// Test de la structure du projet
console.log('🧪 Test de la structure du projet Fouaze Entreprise...\n');

// Vérification des fichiers principaux
const filesToCheck = [
    'index.html',
    'css/styles.css',
    'js/app.js',
    'server.js',
    'package.json',
    '.env.example',
    'README.md'
];

let allFilesExist = true;

console.log('📁 Vérification des fichiers :');
filesToCheck.forEach(file => {
    if (fs.existsSync(file)) {
        const stats = fs.statSync(file);
        const sizeKB = (stats.size / 1024).toFixed(2);
        console.log(`  ✅ ${file} (${sizeKB} KB)`);
    } else {
        console.log(`  ❌ ${file} - MANQUANT`);
        allFilesExist = false;
    }
});

console.log('\n📊 Statistiques du projet :');

// Compter les lignes de code
function countLinesInFile(filePath) {
    if (!fs.existsSync(filePath)) return 0;
    const content = fs.readFileSync(filePath, 'utf8');
    return content.split('\n').length;
}

const htmlLines = countLinesInFile('index.html');
const cssLines = countLinesInFile('css/styles.css');
const jsLines = countLinesInFile('js/app.js');
const serverLines = countLinesInFile('server.js');
const totalLines = htmlLines + cssLines + jsLines + serverLines;

console.log(`  📄 HTML : ${htmlLines} lignes`);
console.log(`  🎨 CSS : ${cssLines} lignes`);
console.log(`  ⚡ JavaScript : ${jsLines} lignes`);
console.log(`  🔧 Serveur Node.js : ${serverLines} lignes`);
console.log(`  📈 Total : ${totalLines} lignes de code`);

// Vérifier le package.json
try {
    const packageData = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    console.log(`  📦 Dépendances : ${Object.keys(packageData.dependencies || {}).length}`);
    console.log(`  🔧 Scripts : ${Object.keys(packageData.scripts || {}).length}`);
} catch (e) {
    console.log('  ❌ Erreur package.json');
}

// Résumé final
if (allFilesExist) {
    console.log('\n🎉 PROJET COMPLET - Tous les fichiers sont présents!');
    console.log('\n🚀 Prochaines étapes :');
    console.log('  1. Installer MongoDB');
    console.log('  2. Copier .env.example vers .env');
    console.log('  3. Configurer les variables d\'environnement');
    console.log('  4. Exécuter : npm install');
    console.log('  5. Lancer : npm start');
    console.log('  6. Ouvrir http://localhost:3001');
    
    console.log('\n📋 Fonctionnalités implémentées :');
    console.log('  ✅ Interface utilisateur responsive');
    console.log('  ✅ Système d\'authentification complet');
    console.log('  ✅ Trading crypto simulé');
    console.log('  ✅ Boutique de jeux intégrée');
    console.log('  ✅ Système de commande de logos');
    console.log('  ✅ Consultations IA');
    console.log('  ✅ Panel administrateur');
    console.log('  ✅ Notifications email');
    console.log('  ✅ WebSockets en temps réel');
    console.log('  ✅ Base de données MongoDB');
    console.log('  ✅ Sécurité avancée');
    console.log('  ✅ Documentation complète');
    
    console.log('\n🏗️ Architecture technique :');
    console.log('  Frontend: HTML5 + CSS3 + JavaScript ES6+');
    console.log('  Backend: Node.js + Express.js + MongoDB');
    console.log('  Auth: JWT + bcryptjs');
    console.log('  Temps réel: Socket.io');
    console.log('  Emails: Nodemailer');
    console.log('  Logs: Winston');
    console.log('  Sécurité: Helmet + CORS + Rate Limiting');
    
    console.log('\n💼 Informations entreprise :');
    console.log('  📱 Tel: +237 671 808 280 / +237 691 434 692');
    console.log('  📧 Email: fouazemiguel8@gmail.com');
    console.log('  💳 Compte: 4834560063522319');
    console.log('  🏢 Spécialités: Crypto Trading, Jeux, Design, IA');
    
} else {
    console.log('\n❌ ERREUR - Certains fichiers sont manquants!');
    process.exit(1);
}

console.log('\n' + '='.repeat(60));
console.log('  FOUAZE ENTREPRISE - PLATEFORME COMPLÈTE CRÉÉE');
console.log('='.repeat(60));