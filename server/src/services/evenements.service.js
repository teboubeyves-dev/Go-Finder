// Importe le client Prisma
const prisma = require('../config/prisma');
// Importe l'erreur HTTP personnalisée
const HttpError = require('../utils/httpError');

// Champs renvoyés au public (on n'expose pas l'identifiant de l'auteur)
const CHAMPS_PUBLICS = {
  id: true,
  titre: true,
  description: true,
  dateDebut: true,
  dateFin: true,
  lieuNom: true,
  adresse: true,
  quartier: true,
  photo: true,
  photos: true,
  prix: true,
  lienBilletterie: true,
  estSponsorise: true,
};

// Liste publique : événements approuvés et pas encore terminés
async function listerPublics({ page, limite }) {
  // Date et heure actuelles
  const maintenant = new Date();
  // Conditions de la liste
  const where = {
    // Seuls les événements approuvés sont visibles
    statut: 'APPROUVE',
    // Pas terminé : date de fin future, ou sans date de fin et début futur
    OR: [{ dateFin: { gte: maintenant } }, { dateFin: null, dateDebut: { gte: maintenant } }],
  };
  // Comptage et lecture dans une transaction
  const [total, data] = await prisma.$transaction([
    prisma.evenement.count({ where }),
    prisma.evenement.findMany({
      where,
      // Seulement les champs publics
      select: CHAMPS_PUBLICS,
      // Les événements sponsorisés d'abord, puis les plus proches dans le temps
      orderBy: [{ estSponsorise: 'desc' }, { dateDebut: 'asc' }],
      skip: (page - 1) * limite,
      take: limite,
    }),
  ]);
  // Renvoie les données et la pagination
  return { data, meta: { total, page, limite, pages: Math.ceil(total / limite) } };
}

// Liste publique des événements passés (approuvés et terminés), du plus récent au plus ancien
async function listerPasses({ page, limite }) {
  // Date et heure actuelles
  const maintenant = new Date();
  // Conditions : c'est exactement l'inverse de la liste des événements à venir
  const where = {
    // Seuls les événements approuvés sont visibles
    statut: 'APPROUVE',
    // Terminé : date de fin passée, ou sans date de fin et début passé
    OR: [{ dateFin: { lt: maintenant } }, { dateFin: null, dateDebut: { lt: maintenant } }],
  };
  // Comptage et lecture dans une transaction
  const [total, data] = await prisma.$transaction([
    prisma.evenement.count({ where }),
    prisma.evenement.findMany({
      where,
      // Seulement les champs publics
      select: CHAMPS_PUBLICS,
      // Les plus récents d'abord
      orderBy: { dateDebut: 'desc' },
      skip: (page - 1) * limite,
      take: limite,
    }),
  ]);
  // Renvoie les données et la pagination
  return { data, meta: { total, page, limite, pages: Math.ceil(total / limite) } };
}

// Détail public d'un événement approuvé
async function obtenirPublic(id) {
  const evenement = await prisma.evenement.findFirst({
    // Doit être approuvé
    where: { id, statut: 'APPROUVE' },
    select: CHAMPS_PUBLICS,
  });
  // Introuvable ou non approuvé
  if (!evenement) throw new HttpError(404, 'Événement introuvable');
  // Renvoie l'événement
  return evenement;
}

// Soumission d'un événement : le statut est TOUJOURS imposé par le serveur
function soumettre(donnees, auteurId) {
  return prisma.evenement.create({
    data: {
      // Champs validés (Zod a retiré tout champ inconnu, donc pas de statut venant du client)
      ...donnees,
      // L'auteur vient du jeton, jamais du formulaire
      auteurId,
      // Tout événement commence en attente de modération
      statut: 'EN_ATTENTE',
    },
  });
}

// Soumissions d'un utilisateur, avec leur statut
function mesSoumissions(auteurId) {
  return prisma.evenement.findMany({
    // Uniquement ses propres événements
    where: { auteurId },
    // Les plus récents d'abord
    orderBy: { soumisLe: 'desc' },
  });
}

// Liste admin avec filtre facultatif par statut
async function listerAdmin({ statut, page, limite }) {
  // Filtre par statut s'il est fourni
  const where = statut ? { statut } : {};
  // Comptage et lecture dans une transaction
  const [total, data] = await prisma.$transaction([
    prisma.evenement.count({ where }),
    prisma.evenement.findMany({
      where,
      // Inclut l'auteur (champs sûrs uniquement)
      include: { auteur: { select: { id: true, nom: true, prenom: true, email: true } } },
      // Les plus anciennes soumissions d'abord (file d'attente)
      orderBy: { soumisLe: 'asc' },
      skip: (page - 1) * limite,
      take: limite,
    }),
  ]);
  // Renvoie les données et la pagination
  return { data, meta: { total, page, limite, pages: Math.ceil(total / limite) } };
}

// Approuve ou refuse un événement
function changerStatut(id, { statut, motifRefus }) {
  return prisma.evenement.update({
    // Événement visé (erreur P2025 gérée s'il n'existe pas)
    where: { id },
    data: {
      // Nouveau statut
      statut,
      // Le motif n'est conservé que pour un refus
      motifRefus: statut === 'REFUSE' ? motifRefus : null,
      // La date d'approbation n'est renseignée que pour une approbation
      approuveLe: statut === 'APPROUVE' ? new Date() : null,
    },
  });
}

// Met un événement à la une (grande carte sur le site) ou l'en retire
function changerSponsoring(id, estSponsorise) {
  return prisma.evenement.update({
    // Événement visé (erreur P2025 gérée s'il n'existe pas)
    where: { id },
    // Nouvelle valeur du drapeau de sponsoring
    data: { estSponsorise },
  });
}

// Supprime définitivement un événement
function supprimer(id) {
  // Aucune autre table ne dépend d'un événement : la suppression est sans risque pour le reste des données
  return prisma.evenement.delete({ where: { id } });
}

// Exporte les fonctions
module.exports = { listerPublics, listerPasses, obtenirPublic, soumettre, mesSoumissions, listerAdmin, changerStatut, changerSponsoring, supprimer };
