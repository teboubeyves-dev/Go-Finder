// Importe Express
const express = require('express');
// Importe CORS : autorise le front-end à appeler l'API
const cors = require('cors');
// Importe Helmet : ajoute des en-têtes HTTP de sécurité
const helmet = require('helmet');
// Importe Morgan : journal des requêtes
const morgan = require('morgan');
// Importe Sentry : suivi des erreurs
const Sentry = require('@sentry/node');
// Importe l'ensemble des routes
const routes = require('./routes');
// Importe les gestionnaires d'erreurs
const { notFound, errorHandler } = require('./middlewares/error');

// Crée l'application Express
const app = express();

// Fait confiance au proxy de l'hébergeur (nécessaire pour lire la vraie IP du visiteur)
app.set('trust proxy', 1);
// Active les en-têtes de sécurité
app.use(helmet());
// Autorise uniquement le(s) site(s) listé(s) dans CLIENT_URL ; aucun si la variable est vide
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : false }));
// Journalise les requêtes, sauf pendant les tests
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));
// Lit le JSON reçu, avec une taille maximale de 100 ko
app.use(express.json({ limit: '100kb' }));

// Toutes les routes de l'API commencent par /api/v1
app.use('/api/v1', routes);

// Sentry capture les erreurs : à placer après les routes et avant nos gestionnaires d'erreurs
Sentry.setupExpressErrorHandler(app);
// Route inconnue : 404
app.use(notFound);
// Gestionnaire d'erreurs final
app.use(errorHandler);

// Exporte l'application (utilisée par server.js et par les tests)
module.exports = app;
