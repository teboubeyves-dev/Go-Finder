// Importe l'erreur HTTP personnalisée
const HttpError = require('../utils/httpError');

// Middleware : transforme une route inconnue en erreur 404
function notFound(req, res, next) {
  // Transmet l'erreur au gestionnaire d'erreurs
  next(new HttpError(404, 'Route introuvable'));
}

// Gestionnaire d'erreurs central (Express le reconnaît à ses 4 paramètres)
function errorHandler(err, req, res, _next) {
  // Code HTTP par défaut : 500 (erreur serveur)
  let status = err.status || 500;
  // Message par défaut
  let message = err.message;

  // JSON mal formé envoyé par le client
  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'JSON invalide';
  }
  // Prisma P2002 : valeur unique déjà existante (ex : email)
  if (err.code === 'P2002') {
    status = 409;
    message = 'Cette valeur existe déjà';
  }
  // Prisma P2025 : élément introuvable lors d'une modification ou suppression
  if (err.code === 'P2025') {
    status = 404;
    message = 'Élément introuvable';
  }
  // Prisma P2003 : référence invalide ou élément encore utilisé ailleurs
  if (err.code === 'P2003') {
    status = 400;
    message = 'Référence invalide ou élément encore utilisé';
  }

  // Les erreurs 500 sont journalisées dans la console
  if (status >= 500) {
    console.error(err);
    // On ne révèle pas les détails internes au client
    message = 'Erreur interne du serveur';
  }

  // Envoie la réponse JSON d'erreur
  res.status(status).json({ message, details: err.details });
}

// Exporte les deux middlewares
module.exports = { notFound, errorHandler };
