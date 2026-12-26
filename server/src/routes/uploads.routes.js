// Importe Express
const express = require('express');
// Importe le contrôleur d'envoi d'images
const ctrl = require('../controllers/uploads.controller');
// Importe le middleware qui vérifie le jeton
const { auth } = require('../middlewares/auth');
// Importe le limiteur de requêtes
const { limiteUpload } = require('../middlewares/rateLimit');

// Crée le routeur
const router = express.Router();

// Demande de signature : réservée aux utilisateurs connectés, et limitée en nombre
router.post('/signature', limiteUpload, auth, ctrl.signature);

// Exporte le routeur
module.exports = router;
