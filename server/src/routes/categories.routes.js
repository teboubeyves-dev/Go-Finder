// Importe Express
const express = require('express');
// Importe le contrôleur des catégories
const ctrl = require('../controllers/categories.controller');
// Importe les middlewares d'authentification
const { auth, admin } = require('../middlewares/auth');
// Importe la validation
const validate = require('../middlewares/validate');
// Importe les schémas
const categories = require('../schemas/categories.schema');
const common = require('../schemas/common.schema');

// Crée le routeur
const router = express.Router();

// Liste publique
router.get('/', ctrl.lister);
// Création : admin
router.post('/', auth, admin, validate(categories.creer), ctrl.creer);
// Modification : admin
router.put('/:id', auth, admin, validate(common.id, 'params'), validate(categories.modifier), ctrl.modifier);
// Suppression : admin
router.delete('/:id', auth, admin, validate(common.id, 'params'), ctrl.supprimer);

// Exporte le routeur
module.exports = router;
