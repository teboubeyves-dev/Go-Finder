// Importe Express
const express = require('express');
// Importe le contrôleur des événements
const ctrl = require('../controllers/evenements.controller');
// Importe le middleware qui vérifie le jeton
const { auth } = require('../middlewares/auth');
// Importe la validation
const validate = require('../middlewares/validate');
// Importe les schémas
const evenements = require('../schemas/evenements.schema');
const common = require('../schemas/common.schema');

// Crée le routeur
const router = express.Router();

// Liste publique paginée
router.get('/', validate(common.pagination, 'query'), ctrl.listerPublics);
// IMPORTANT : cette route doit précéder "/:id", sinon "mes-soumissions" serait pris pour un identifiant
router.get('/mes-soumissions', auth, ctrl.mesSoumissions);
// Détail public d'un événement approuvé
router.get('/:id', validate(common.id, 'params'), ctrl.obtenirPublic);
// Soumission : utilisateur connecté
router.post('/', auth, validate(evenements.creer), ctrl.soumettre);

// Exporte le routeur
module.exports = router;
