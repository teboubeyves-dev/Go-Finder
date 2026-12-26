// Importe Express
const express = require('express');

// Crée le routeur principal
const router = express.Router();

// Route de santé : sert à vérifier que l'API répond
router.get('/health', (req, res) => res.json({ status: 'ok' }));

// Branche chaque groupe de routes sur son préfixe
router.use('/auth', require('./auth.routes'));
router.use('/lieux', require('./lieux.routes'));
router.use('/categories', require('./categories.routes'));
router.use('/evenements', require('./evenements.routes'));
router.use('/newsletter', require('./newsletter.routes'));
router.use('/contact', require('./contact.routes'));
router.use('/uploads', require('./uploads.routes'));
router.use('/admin', require('./admin.routes'));

// Exporte le routeur principal
module.exports = router;
