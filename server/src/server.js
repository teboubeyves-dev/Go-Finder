// Charge le fichier .env AVANT tout le reste
require('dotenv').config();
// Initialise Sentry le plus tôt possible
require('./instrument');
// Importe l'application Express
const app = require('./app');
// Importe le client Prisma (pour l'arrêt propre)
const prisma = require('./config/prisma');

// Sans secret JWT, l'API ne doit pas démarrer
if (!process.env.JWT_SECRET) {
  // Affiche la raison de l'arrêt
  console.error('JWT_SECRET manquant dans les variables d\'environnement');
  // Arrête le programme avec un code d'erreur
  process.exit(1);
}

// Port d'écoute : celui de l'environnement, sinon 4000
const port = process.env.PORT || 4000;
// Démarre le serveur
const serveur = app.listen(port, () => {
  // Confirme le démarrage
  console.log('API Go Finder démarrée sur le port ' + port);
});

// Arrêt propre quand l'hébergeur ou Docker demande l'arrêt
process.on('SIGTERM', async () => {
  // Cesse d'accepter de nouvelles connexions
  serveur.close();
  // Ferme la connexion à la base
  await prisma.$disconnect();
  // Quitte avec succès
  process.exit(0);
});
