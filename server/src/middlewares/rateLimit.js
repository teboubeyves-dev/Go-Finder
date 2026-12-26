// Importe la fonction qui limite le nombre de requêtes par adresse IP
const { rateLimit } = require('express-rate-limit');

// Fabrique un limiteur : "limite" requêtes maximum par fenêtre de 15 minutes
function creerLimiteur(limite) {
  return rateLimit({
    // Durée de la fenêtre : 15 minutes en millisecondes
    windowMs: 15 * 60 * 1000,
    // Nombre maximum de requêtes dans la fenêtre
    limit: limite,
    // Envoie les en-têtes standards d'information
    standardHeaders: true,
    // Désactive les anciens en-têtes
    legacyHeaders: false,
    // Message renvoyé quand la limite est dépassée
    message: { message: 'Trop de requêtes, réessayez plus tard' },
  });
}

// Limiteur pour inscription et connexion
const limiteAuth = creerLimiteur(20);
// Limiteur pour les formulaires publics (contact, newsletter)
const limiteFormulaire = creerLimiteur(10);

// Limiteur pour les demandes de signature d'envoi d'image
const limiteUpload = creerLimiteur(30);

// Exporte les limiteurs
module.exports = { limiteAuth, limiteFormulaire, limiteUpload };
