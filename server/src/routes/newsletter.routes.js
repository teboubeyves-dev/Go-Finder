// Importe Express
const express = require('express');
// Importe le contrôleur divers
const ctrl = require('../controllers/divers.controller');
// Importe la validation
const validate = require('../middlewares/validate');
// Importe le limiteur des formulaires publics
const { limiteFormulaire } = require('../middlewares/rateLimit');
// Importe les schémas
const { newsletter } = require('../schemas/divers.schema');

// Crée le routeur
const router = express.Router();

// Inscription à la newsletter
router.post('/', limiteFormulaire, validate(newsletter), ctrl.abonner);
// Désabonnement
router.post('/desabonnement', limiteFormulaire, validate(newsletter), ctrl.desabonner);

// Exporte le routeur
module.exports = router;
