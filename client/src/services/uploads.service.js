// Importe l'instance axios configurée (elle ajoute le jeton de connexion)
import api from './api';

// Demande à notre API une signature qui autorise un envoi d'image
export async function demanderSignature() {
  // Appel protégé : seul un utilisateur connecté reçoit une signature
  const { data } = await api.post('/uploads/signature');
  // Renvoie { cloudName, apiKey, timestamp, signature, folder, allowedFormats }
  return data;
}

// Envoie une image directement à Cloudinary et renvoie son adresse web sécurisée (https)
export async function televerserImage(fichier) {
  // Obtient la signature auprès de notre API
  const s = await demanderSignature();
  // Prépare le formulaire envoyé à Cloudinary
  const formulaire = new FormData();
  // Le fichier lui-même
  formulaire.append('file', fichier);
  // Clé publique du compte Cloudinary
  formulaire.append('api_key', s.apiKey);
  // Heure de la signature
  formulaire.append('timestamp', String(s.timestamp));
  // Signature calculée par notre serveur
  formulaire.append('signature', s.signature);
  // Dossier de rangement (couvert par la signature)
  formulaire.append('folder', s.folder);
  // Formats autorisés (couverts par la signature)
  formulaire.append('allowed_formats', s.allowedFormats);
  // Envoie à Cloudinary avec fetch : on n'utilise PAS axios ici, pour ne pas leur transmettre notre jeton de connexion
  const reponse = await fetch('https://api.cloudinary.com/v1_1/' + s.cloudName + '/image/upload', {
    method: 'POST',
    body: formulaire,
  });
  // Lit la réponse JSON
  const donnees = await reponse.json();
  // En cas d'échec, transmet le message de Cloudinary
  if (!reponse.ok) throw new Error(donnees.error?.message || "Échec de l'envoi de l'image");
  // Renvoie l'adresse sécurisée de l'image
  return donnees.secure_url;
}
