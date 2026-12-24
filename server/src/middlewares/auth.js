// Importe la bibliothèque qui vérifie les jetons JWT
const jwt = require('jsonwebtoken');
// Importe l'erreur HTTP personnalisée
const HttpError = require('../utils/httpError');

// Middleware : vérifie que la requête porte un jeton valide
function auth(req, res, next) {
  // Lit l'en-tête Authorization (chaîne vide s'il est absent)
  const entete = req.headers.authorization || '';
  // Extrait le jeton après "Bearer " ; null si le format est incorrect
  const jeton = entete.startsWith('Bearer ') ? entete.slice(7) : null;
  // Sans jeton : erreur 401 (non connecté)
  if (!jeton) return next(new HttpError(401, 'Connexion requise'));
  try {
    // Vérifie la signature et la date d'expiration, puis lit le contenu du jeton
    req.user = jwt.verify(jeton, process.env.JWT_SECRET);
    // Passe au middleware ou à la route suivante
    return next();
  } catch {
    // Jeton falsifié ou expiré : erreur 401
    return next(new HttpError(401, 'Jeton invalide ou expiré'));
  }
}

// Middleware : à placer APRÈS auth, vérifie que l'utilisateur est administrateur
function admin(req, res, next) {
  // Si le rôle n'est pas ADMIN : erreur 403 (connecté mais non autorisé)
  if (!req.user || req.user.role !== 'ADMIN') {
    return next(new HttpError(403, 'Accès réservé aux administrateurs'));
  }
  // Sinon on continue
  return next();
}

// Exporte les deux middlewares
module.exports = { auth, admin };
