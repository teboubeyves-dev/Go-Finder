// Importe le SDK Sentry pour Node.js
const Sentry = require('@sentry/node');

// N'active Sentry que si une clé DSN est fournie dans l'environnement
if (process.env.SENTRY_DSN) {
  // Initialise Sentry
  Sentry.init({
    // Adresse du projet Sentry qui reçoit les erreurs
    dsn: process.env.SENTRY_DSN,
    // Nom de l'environnement affiché dans Sentry
    environment: process.env.NODE_ENV || 'development',
    // Mesure de performance sur 10 % des requêtes seulement
    tracesSampleRate: 0.1,
  });
}
