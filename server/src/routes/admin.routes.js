// Importe Express
const express = require('express');
// Importe les contrôleurs
const evenementsCtrl = require('../controllers/evenements.controller');
const lieuxCtrl = require('../controllers/lieux.controller');
const diversCtrl = require('../controllers/divers.controller');
// Importe les middlewares d'authentification
const { auth, admin } = require('../middlewares/auth');
// Importe la validation
const validate = require('../middlewares/validate');
// Importe les schémas
const evenements = require('../schemas/evenements.schema');
const common = require('../schemas/common.schema');

// Crée le routeur
const router = express.Router();

// Toutes les routes ci-dessous exigent d'être connecté ET administrateur
router.use(auth, admin);

// Compteurs du tableau de bord
router.get('/stats', diversCtrl.stats);
// Liste des événements (filtre par statut)
router.get('/evenements', validate(evenements.listeAdmin, 'query'), evenementsCtrl.listerAdmin);
// Approbation ou refus d'un événement
router.patch(
  '/evenements/:id/statut',
  validate(common.id, 'params'),
  validate(evenements.statut),
  evenementsCtrl.changerStatut,
);
// Mise à la une (ou retrait) d'un événement
router.patch(
  '/evenements/:id/sponsor',
  validate(common.id, 'params'),
  validate(evenements.sponsor),
  evenementsCtrl.changerSponsoring,
);
// Suppression définitive d'un événement
router.delete('/evenements/:id', validate(common.id, 'params'), evenementsCtrl.supprimer);
// Liste des lieux, masqués inclus
router.get('/lieux', validate(common.pagination, 'query'), lieuxCtrl.listerAdmin);
// Liste des messages de contact
router.get('/messages', validate(common.pagination, 'query'), diversCtrl.listerMessages);
// Marquer un message comme lu
router.patch('/messages/:id/lu', validate(common.id, 'params'), diversCtrl.marquerLu);
// Liste des abonnés à la newsletter
router.get('/abonnes', diversCtrl.listerAbonnes);

// Exporte le routeur
module.exports = router;
