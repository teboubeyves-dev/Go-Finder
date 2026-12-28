// Importe l'utilitaire qui capture les erreurs async
const asyncHandler = require('../utils/asyncHandler');
// Importe le service des événements
const service = require('../services/evenements.service');

// GET /evenements
const listerPublics = asyncHandler(async (req, res) => {
  // Liste publique paginée
  res.json(await service.listerPublics(req.query));
});

// GET /evenements/passes
const listerPasses = asyncHandler(async (req, res) => {
  // Liste publique paginée des événements terminés
  res.json(await service.listerPasses(req.query));
});

// GET /evenements/:id
const obtenirPublic = asyncHandler(async (req, res) => {
  // Détail d'un événement approuvé
  res.json(await service.obtenirPublic(req.params.id));
});

// POST /evenements
const soumettre = asyncHandler(async (req, res) => {
  // L'auteur vient du jeton ; le statut est imposé par le service
  const evenement = await service.soumettre(req.body, req.user.id);
  // 201 = créé
  res.status(201).json(evenement);
});

// GET /evenements/mes-soumissions
const mesSoumissions = asyncHandler(async (req, res) => {
  // Soumissions de l'utilisateur connecté
  res.json(await service.mesSoumissions(req.user.id));
});

// GET /admin/evenements
const listerAdmin = asyncHandler(async (req, res) => {
  // Liste admin filtrable par statut
  res.json(await service.listerAdmin(req.query));
});

// PATCH /admin/evenements/:id/statut
const changerStatut = asyncHandler(async (req, res) => {
  // Approuve ou refuse l'événement
  res.json(await service.changerStatut(req.params.id, req.body));
});

// PATCH /admin/evenements/:id/sponsor
const changerSponsoring = asyncHandler(async (req, res) => {
  // Met l'événement à la une ou l'en retire
  res.json(await service.changerSponsoring(req.params.id, req.body.estSponsorise));
});

// DELETE /admin/evenements/:id
const supprimer = asyncHandler(async (req, res) => {
  // Supprime l'événement (erreur P2025 gérée s'il n'existe pas)
  await service.supprimer(req.params.id);
  // 204 = succès sans contenu
  res.status(204).send();
});

// Exporte les contrôleurs
module.exports = { listerPublics, listerPasses, obtenirPublic, soumettre, mesSoumissions, listerAdmin, changerStatut, changerSponsoring, supprimer };
