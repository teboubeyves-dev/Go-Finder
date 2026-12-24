// Erreur personnalisée qui porte un code HTTP (400, 401, 404...)
class HttpError extends Error {
  // Le constructeur reçoit le code, le message et des détails facultatifs
  constructor(status, message, details) {
    // Appelle le constructeur de la classe Error avec le message
    super(message);
    // Mémorise le code HTTP
    this.status = status;
    // Mémorise les détails (ex : liste des champs invalides)
    this.details = details;
  }
}

// Exporte la classe
module.exports = HttpError;
