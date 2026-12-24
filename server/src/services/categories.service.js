// Importe le client Prisma
const prisma = require('../config/prisma');

// Liste toutes les catégories par ordre alphabétique
function lister() {
  return prisma.categorie.findMany({ orderBy: { nom: 'asc' } });
}

// Crée une catégorie
function creer(donnees) {
  return prisma.categorie.create({ data: donnees });
}

// Modifie une catégorie (erreur P2025 gérée si elle n'existe pas)
function modifier(id, donnees) {
  return prisma.categorie.update({ where: { id }, data: donnees });
}

// Supprime une catégorie (erreur P2003 gérée si des lieux l'utilisent)
function supprimer(id) {
  return prisma.categorie.delete({ where: { id } });
}

// Exporte les fonctions
module.exports = { lister, creer, modifier, supprimer };
