// Importe l'erreur HTTP personnalisée
const HttpError = require('../utils/httpError');

// Fabrique un middleware qui valide req[source] (body, params ou query) avec un schéma Zod
module.exports = (schema, source = 'body') => (req, res, next) => {
  // Teste les données sans lever d'exception
  const resultat = schema.safeParse(req[source]);
  // Si les données sont invalides
  if (!resultat.success) {
    // Transforme les erreurs Zod en une liste lisible champ + message
    const details = resultat.error.issues.map((i) => ({
      // Nom du champ fautif
      champ: i.path.join('.'),
      // Message d'erreur en français
      message: i.message,
    }));
    // Renvoie une erreur 400 avec le détail
    return next(new HttpError(400, 'Données invalides', details));
  }
  // Remplace les données brutes par les données nettoyées et converties par Zod
  req[source] = resultat.data;
  // Passe à la suite
  return next();
};
