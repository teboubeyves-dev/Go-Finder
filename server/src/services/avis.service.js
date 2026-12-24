// Importe le client Prisma
const prisma = require('../config/prisma');
// Importe l'erreur HTTP personnalisée
const HttpError = require('../utils/httpError');

// Ajoute un avis puis recalcule la note moyenne du lieu
async function ajouter(lieuId, utilisateurId, { note, commentaire }) {
  // Vérifie que le lieu existe et est visible
  const lieu = await prisma.lieu.findFirst({ where: { id: lieuId, estVisible: true } });
  // Sinon : 404
  if (!lieu) throw new HttpError(404, 'Lieu introuvable');
  try {
    // Transaction : si une étape échoue, tout est annulé
    return await prisma.$transaction(async (tx) => {
      // Crée l'avis
      const avis = await tx.avis.create({ data: { note, commentaire, lieuId, utilisateurId } });
      // Calcule la moyenne et le nombre d'avis du lieu
      const stats = await tx.avis.aggregate({
        where: { lieuId },
        _avg: { note: true },
        _count: { note: true },
      });
      // Met à jour le lieu avec la moyenne arrondie à une décimale
      await tx.lieu.update({
        where: { id: lieuId },
        data: {
          noteMoyenne: Math.round((stats._avg.note || 0) * 10) / 10,
          nbAvis: stats._count.note,
        },
      });
      // Renvoie l'avis créé
      return avis;
    });
  } catch (erreur) {
    // Contrainte unique violée : cet utilisateur a déjà noté ce lieu
    if (erreur.code === 'P2002') throw new HttpError(409, 'Vous avez déjà noté ce lieu');
    // Toute autre erreur est transmise telle quelle
    throw erreur;
  }
}

// Exporte la fonction
module.exports = { ajouter };
