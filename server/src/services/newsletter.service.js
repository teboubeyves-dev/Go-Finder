// Importe le client Prisma
const prisma = require('../config/prisma');

// Inscrit un email (ou le réactive s'il existait déjà), sans erreur en cas de doublon
function inscrire(email) {
  return prisma.newsletter.upsert({
    // Cherche l'email
    where: { email },
    // S'il existe : on le réactive
    update: { estActif: true },
    // Sinon : on le crée
    create: { email },
  });
}

// Désabonne un email sans le supprimer
async function desabonner(email) {
  // Met estActif à false pour cet email, s'il existe
  await prisma.newsletter.updateMany({ where: { email }, data: { estActif: false } });
}

// Liste les abonnés actifs (admin)
function listerActifs() {
  return prisma.newsletter.findMany({ where: { estActif: true }, orderBy: { creeLe: 'desc' } });
}

// Exporte les fonctions
module.exports = { inscrire, desabonner, listerActifs };
