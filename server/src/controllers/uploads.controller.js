// Importe l'utilitaire qui capture les erreurs
const asyncHandler = require('../utils/asyncHandler');
// Importe le service d'envoi d'images
const uploadsService = require('../services/uploads.service');

// POST /uploads/signature
const signature = asyncHandler(async (req, res) => {
  // Renvoie les informations de signature pour un envoi direct vers Cloudinary
  res.json(uploadsService.signer());
});

// Exporte les contrôleurs
module.exports = { signature };
