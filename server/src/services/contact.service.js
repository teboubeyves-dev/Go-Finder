// Importe le client Prisma
const prisma = require('../config/prisma');

// Enregistre un message de contact
function creer(donnees) {
  return prisma.messageContact.create({ data: donnees });
}

// Liste paginée des messages (admin), les plus récents d'abord
async function lister({ page, limite }) {
  // Comptage et lecture dans une transaction
  const [total, data] = await prisma.$transaction([
    prisma.messageContact.count(),
    prisma.messageContact.findMany({
      orderBy: { envoyeLe: 'desc' },
      skip: (page - 1) * limite,
      take: limite,
    }),
  ]);
  // Renvoie les données et la pagination
  return { data, meta: { total, page, limite, pages: Math.ceil(total / limite) } };
}

// Marque un message comme lu
function marquerLu(id) {
  return prisma.messageContact.update({ where: { id }, data: { estLu: true } });
}

// Exporte les fonctions
module.exports = { creer, lister, marquerLu };
