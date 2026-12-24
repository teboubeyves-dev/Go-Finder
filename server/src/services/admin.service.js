// Importe le client Prisma
const prisma = require('../config/prisma');

// Compteurs affichés sur le tableau de bord
async function stats() {
  // Exécute les 5 comptages dans une seule transaction
  const [evenementsEnAttente, messagesNonLus, abonnesActifs, lieux, utilisateurs] =
    await prisma.$transaction([
      // Événements à modérer
      prisma.evenement.count({ where: { statut: 'EN_ATTENTE' } }),
      // Messages non lus
      prisma.messageContact.count({ where: { estLu: false } }),
      // Abonnés actifs à la newsletter
      prisma.newsletter.count({ where: { estActif: true } }),
      // Nombre total de lieux
      prisma.lieu.count(),
      // Nombre total d'utilisateurs
      prisma.utilisateur.count(),
    ]);
  // Renvoie l'ensemble des compteurs
  return { evenementsEnAttente, messagesNonLus, abonnesActifs, lieux, utilisateurs };
}

// Exporte la fonction
module.exports = { stats };
