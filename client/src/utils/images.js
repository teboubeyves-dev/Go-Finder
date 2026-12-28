// Importe la fonction qui transforme une erreur en message lisible
import { extraireErreur } from '../services/api';

// Types de fichiers acceptés
export const TYPES_IMAGE = ['image/jpeg', 'image/png', 'image/webp'];
// Taille maximale d'une image : 5 Mo
export const TAILLE_MAX_IMAGE = 5 * 1024 * 1024;

// Contrôle un fichier avant envoi ; renvoie un message d'erreur, ou un texte vide si tout est correct
export function erreurFichier(fichier) {
  // Format non accepté
  if (!TYPES_IMAGE.includes(fichier.type)) return 'Format non accepté : utilisez une image JPG, PNG ou WebP.';
  // Fichier trop lourd
  if (fichier.size > TAILLE_MAX_IMAGE) return 'Image trop lourde : 5 Mo maximum.';
  // Aucun problème
  return '';
}

// Transforme une erreur d'envoi en message lisible
export function messageEnvoi(erreur) {
  // Erreur renvoyée par notre API (non connecté, service non configuré...)
  if (erreur.response) return extraireErreur(erreur);
  // Erreur réseau du navigateur (fetch)
  if (erreur instanceof TypeError) return "Impossible de joindre le service d'images. Vérifiez votre connexion.";
  // Message renvoyé par Cloudinary ou message par défaut
  return erreur.message || "Échec de l'envoi de l'image.";
}

// Rassemble la photo principale et les photos supplémentaires en une liste sans vide ni doublon
export function rassemblerImages(photo, photos) {
  // Met la photo principale en tête, puis les autres
  const toutes = [photo, ...(photos || [])];
  // Retire les valeurs vides, puis les adresses en double
  return toutes.filter(Boolean).filter((adresse, i, tableau) => tableau.indexOf(adresse) === i);
}
