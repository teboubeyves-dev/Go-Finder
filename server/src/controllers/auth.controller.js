// Importe l'utilitaire qui capture les erreurs async
const asyncHandler = require('../utils/asyncHandler');
// Importe le service d'authentification
const authService = require('../services/auth.service');

// POST /auth/inscription
const inscription = asyncHandler(async (req, res) => {
  // Appelle le service avec les données validées
  const resultat = await authService.inscrire(req.body);
  // 201 = ressource créée
  res.status(201).json(resultat);
});

// POST /auth/connexion
const connexion = asyncHandler(async (req, res) => {
  // Appelle le service de connexion
  const resultat = await authService.connecter(req.body);
  // Répond avec l'utilisateur et le jeton
  res.json(resultat);
});

// GET /auth/moi
const moi = asyncHandler(async (req, res) => {
  // L'identifiant vient du jeton vérifié par le middleware auth
  res.json(await authService.moi(req.user.id));
});

// Exporte les contrôleurs
module.exports = { inscription, connexion, moi };
