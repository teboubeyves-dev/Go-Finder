// Importe Express
const express = require('express');
// Importe le contrôleur divers
const ctrl = require('../controllers/divers.controller');
// Importe la validation
const validate = require('../middlewares/validate');
// Importe le limiteur des formulaires publics
const { limiteFormulaire } = require('../middlewares/rateLimit');
// Importe le schéma du contact
const { contact } = require('../schemas/divers.schema');

// Crée le routeur
const router = express.Router();

// Envoi d'un message de contact
router.post('/', limiteFormulaire, validate(contact), ctrl.envoyerMessage);

// Exporte le routeur
module.exports = router;
