// Importe le SDK Cloudinary (version 2) : on s'en sert uniquement pour signer
const { v2: cloudinary } = require('cloudinary');
// Importe l'erreur HTTP personnalisée
const HttpError = require('../utils/httpError');

// Formats d'image acceptés ; Cloudinary refusera tout autre format
const FORMATS = 'jpg,png,webp';

// Prépare une signature qui autorise UN envoi d'image directement vers Cloudinary
function signer() {
  // Lit la configuration Cloudinary dans l'environnement
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  // Si l'une des valeurs manque, le service n'est pas configuré : erreur 503
  if (!cloudName || !apiKey || !apiSecret) {
    throw new HttpError(503, "L'envoi d'images n'est pas configuré sur le serveur");
  }
  // Dossier de rangement des images dans Cloudinary
  const dossier = process.env.CLOUDINARY_FOLDER || 'go-finder';
  // Heure actuelle en secondes : une signature n'est valable que peu de temps
  const timestamp = Math.round(Date.now() / 1000);
  // Paramètres couverts par la signature : le navigateur devra envoyer EXACTEMENT les mêmes
  const parametres = { allowed_formats: FORMATS, folder: dossier, timestamp };
  // Calcule la signature avec le secret, qui ne quitte jamais le serveur
  const signature = cloudinary.utils.api_sign_request(parametres, apiSecret);
  // Renvoie au navigateur tout ce qu'il faut, sauf le secret
  return { cloudName, apiKey, timestamp, signature, folder: dossier, allowedFormats: FORMATS };
}

// Exporte la fonction
module.exports = { signer };
