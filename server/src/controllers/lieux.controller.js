// Importe l'utilitaire qui capture les erreurs async
const asyncHandler = require('../utils/asyncHandler');
// Importe le service des lieux
const lieuxService = require('../services/lieux.service');
// Importe le service des avis
const avisService = require('../services/avis.service');

// GET /lieux
const lister = asyncHandler(async (req, res) => {
  // req.query a déjà été validé et converti
  res.json(await lieuxService.lister(req.query));
});

// GET /admin/lieux
const listerAdmin = asyncHandler(async (req, res) => {
  // Liste incluant les lieux masqués
  res.json(await lieuxService.listerAdmin(req.query));
});

// GET /lieux/:id
const obtenir = asyncHandler(async (req, res) => {
  // Détail d'un lieu
  res.json(await lieuxService.obtenir(req.params.id));
});

// POST /lieux
const creer = asyncHandler(async (req, res) => {
  // Crée le lieu et répond 201
  res.status(201).json(await lieuxService.creer(req.body));
});

// PUT /lieux/:id
const modifier = asyncHandler(async (req, res) => {
  // Modifie le lieu
  res.json(await lieuxService.modifier(req.params.id, req.body));
});

// DELETE /lieux/:id
const supprimer = asyncHandler(async (req, res) => {
  // Supprime le lieu
  await lieuxService.supprimer(req.params.id);
  // 204 = succès sans contenu
  res.status(204).send();
});

// POST /lieux/:id/avis
const ajouterAvis = asyncHandler(async (req, res) => {
  // L'auteur de l'avis vient du jeton
  const avis = await avisService.ajouter(req.params.id, req.user.id, req.body);
  // 201 = créé
  res.status(201).json(avis);
});

// Exporte les contrôleurs
module.exports = { lister, listerAdmin, obtenir, creer, modifier, supprimer, ajouterAvis };
