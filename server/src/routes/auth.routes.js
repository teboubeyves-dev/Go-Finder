// Importe Express pour créer un routeur
const express = require('express');
// Importe le contrôleur d'authentification
const ctrl = require('../controllers/auth.controller');
// Importe le middleware qui vérifie le jeton
const { auth } = require('../middlewares/auth');
// Importe le middleware de validation
const validate = require('../middlewares/validate');
// Importe le limiteur de requêtes pour l'authentification
const { limiteAuth } = require('../middlewares/rateLimit');
// Importe les schémas de validation
const schemas = require('../schemas/auth.schema');

// Crée le routeur
const router = express.Router();

// Inscription : limite -> validation -> contrôleur
router.post('/inscription', limiteAuth, validate(schemas.inscription), ctrl.inscription);
// Connexion : limite -> validation -> contrôleur
router.post('/connexion', limiteAuth, validate(schemas.connexion), ctrl.connexion);
// Profil : jeton requis
router.get('/moi', auth, ctrl.moi);

// Exporte le routeur
module.exports = router;
