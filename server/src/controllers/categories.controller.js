// Importe l'utilitaire qui capture les erreurs async
const asyncHandler = require('../utils/asyncHandler');
// Importe le service des catégories
const service = require('../services/categories.service');

// GET /categories
const lister = asyncHandler(async (req, res) => {
  // Liste toutes les catégories
  res.json(await service.lister());
});

// POST /categories
const creer = asyncHandler(async (req, res) => {
  // Crée la catégorie
  res.status(201).json(await service.creer(req.body));
});

// PUT /categories/:id
const modifier = asyncHandler(async (req, res) => {
  // Modifie la catégorie
  res.json(await service.modifier(req.params.id, req.body));
});

// DELETE /categories/:id
const supprimer = asyncHandler(async (req, res) => {
  // Supprime la catégorie
  await service.supprimer(req.params.id);
  // Succès sans contenu
  res.status(204).send();
});

// Exporte les contrôleurs
module.exports = { lister, creer, modifier, supprimer };
