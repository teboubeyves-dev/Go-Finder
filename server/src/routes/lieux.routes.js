// Importe Express
const express = require('express');
// Importe les contrôleurs des lieux
const ctrl = require('../controllers/lieux.controller');
// Importe les middlewares d'authentification
const { auth, admin } = require('../middlewares/auth');
// Importe le middleware de validation
const validate = require('../middlewares/validate');
// Importe les schémas
const lieux = require('../schemas/lieux.schema');
const common = require('../schemas/common.schema');
const divers = require('../schemas/divers.schema');

// Crée le routeur
const router = express.Router();

// Liste publique filtrable (les filtres sont dans l'URL, donc source "query")
router.get('/', validate(lieux.liste, 'query'), ctrl.lister);
// Détail public d'un lieu
router.get('/:id', validate(common.id, 'params'), ctrl.obtenir);
// Création : admin seulement
router.post('/', auth, admin, validate(lieux.creer), ctrl.creer);
// Modification : admin seulement
router.put('/:id', auth, admin, validate(common.id, 'params'), validate(lieux.modifier), ctrl.modifier);
// Suppression : admin seulement
router.delete('/:id', auth, admin, validate(common.id, 'params'), ctrl.supprimer);
// Ajout d'un avis : utilisateur connecté
router.post('/:id/avis', auth, validate(common.id, 'params'), validate(divers.avis), ctrl.ajouterAvis);

// Exporte le routeur
module.exports = router;
