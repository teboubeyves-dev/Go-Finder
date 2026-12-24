// Importe le client Prisma
const prisma = require('../config/prisma');
// Importe l'erreur HTTP personnalisée
const HttpError = require('../utils/httpError');

// Liste publique : lieux visibles, filtrés et paginés
async function lister({ categorieId, quartier, q, page, limite }) {
  // Condition de base : on ne montre jamais les lieux masqués
  const where = { estVisible: true };
  // Filtre par catégorie
  if (categorieId) where.categorieId = categorieId;
  // Filtre par quartier, sans tenir compte des majuscules
  if (quartier) where.quartier = { equals: quartier, mode: 'insensitive' };
  // Recherche par mot-clé dans le nom OU la description
  if (q) {
    where.OR = [
      { nom: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];
  }
  // Exécute le comptage et la lecture dans une même transaction
  const [total, data] = await prisma.$transaction([
    // Nombre total de résultats
    prisma.lieu.count({ where }),
    // Résultats de la page demandée
    prisma.lieu.findMany({
      where,
      // Inclut la catégorie de chaque lieu
      include: { categorie: true },
      // Tri : formules payantes d'abord, puis meilleure note, puis ancienneté
      orderBy: [{ formule: 'desc' }, { noteMoyenne: 'desc' }, { id: 'asc' }],
      // Nombre d'éléments à sauter (pagination)
      skip: (page - 1) * limite,
      // Nombre d'éléments à lire
      take: limite,
    }),
  ]);
  // Renvoie les données et les informations de pagination
  return { data, meta: { total, page, limite, pages: Math.ceil(total / limite) } };
}

// Liste admin : inclut aussi les lieux masqués
async function listerAdmin({ page, limite }) {
  // Lecture et comptage dans une transaction
  const [total, data] = await prisma.$transaction([
    prisma.lieu.count(),
    prisma.lieu.findMany({
      include: { categorie: true },
      orderBy: { id: 'desc' },
      skip: (page - 1) * limite,
      take: limite,
    }),
  ]);
  // Renvoie les données et la pagination
  return { data, meta: { total, page, limite, pages: Math.ceil(total / limite) } };
}

// Détail d'un lieu visible, avec ses 20 derniers avis
async function obtenir(id) {
  const lieu = await prisma.lieu.findFirst({
    // Lieu visible portant cet identifiant
    where: { id, estVisible: true },
    include: {
      // Catégorie du lieu
      categorie: true,
      // Avis les plus récents, avec le nom de l'auteur uniquement
      avis: {
        orderBy: { creeLe: 'desc' },
        take: 20,
        include: { utilisateur: { select: { prenom: true, nom: true } } },
      },
    },
  });
  // Lieu introuvable ou masqué
  if (!lieu) throw new HttpError(404, 'Lieu introuvable');
  // Renvoie le lieu
  return lieu;
}

// Crée un lieu
function creer(donnees) {
  return prisma.lieu.create({ data: donnees, include: { categorie: true } });
}

// Modifie un lieu
function modifier(id, donnees) {
  return prisma.lieu.update({ where: { id }, data: donnees, include: { categorie: true } });
}

// Supprime un lieu (ses avis sont supprimés en cascade)
function supprimer(id) {
  return prisma.lieu.delete({ where: { id } });
}

// Exporte les fonctions
module.exports = { lister, listerAdmin, obtenir, creer, modifier, supprimer };
