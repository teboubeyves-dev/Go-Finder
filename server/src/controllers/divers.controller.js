// Importe l'utilitaire qui capture les erreurs async
const asyncHandler = require('../utils/asyncHandler');
// Importe les services newsletter, contact et admin
const newsletterService = require('../services/newsletter.service');
const contactService = require('../services/contact.service');
const adminService = require('../services/admin.service');

// POST /newsletter
const abonner = asyncHandler(async (req, res) => {
  // Inscrit l'email
  await newsletterService.inscrire(req.body.email);
  // Message simple, identique que l'email soit nouveau ou non
  res.status(201).json({ message: 'Inscription à la newsletter confirmée' });
});

// POST /newsletter/desabonnement
const desabonner = asyncHandler(async (req, res) => {
  // Désabonne l'email
  await newsletterService.desabonner(req.body.email);
  // Même réponse que l'email existe ou non (ne révèle rien)
  res.json({ message: 'Désabonnement pris en compte' });
});

// POST /contact
const envoyerMessage = asyncHandler(async (req, res) => {
  // Enregistre le message
  await contactService.creer(req.body);
  // Confirme à l'expéditeur
  res.status(201).json({ message: 'Message envoyé' });
});

// GET /admin/messages
const listerMessages = asyncHandler(async (req, res) => {
  // Liste paginée des messages
  res.json(await contactService.lister(req.query));
});

// PATCH /admin/messages/:id/lu
const marquerLu = asyncHandler(async (req, res) => {
  // Marque le message comme lu
  res.json(await contactService.marquerLu(req.params.id));
});

// GET /admin/abonnes
const listerAbonnes = asyncHandler(async (req, res) => {
  // Liste des abonnés actifs
  res.json(await newsletterService.listerActifs());
});

// GET /admin/stats
const stats = asyncHandler(async (req, res) => {
  // Compteurs du tableau de bord
  res.json(await adminService.stats());
});

// Exporte les contrôleurs
module.exports = { abonner, desabonner, envoyerMessage, listerMessages, marquerLu, listerAbonnes, stats };
