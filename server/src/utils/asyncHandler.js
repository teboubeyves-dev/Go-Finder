// Express 4 n'attrape pas les erreurs des fonctions async : cet utilitaire s'en charge
module.exports = (fn) => (req, res, next) =>
  // Exécute la fonction et, en cas d'erreur, la transmet au gestionnaire d'erreurs via next
  Promise.resolve(fn(req, res, next)).catch(next);
