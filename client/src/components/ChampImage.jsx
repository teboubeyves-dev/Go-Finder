// Importe l'état local
import { useState } from 'react';
// Importe l'envoi d'image et l'extraction d'erreur
import { televerserImage } from '../services/uploads.service';
import { extraireErreur } from '../services/api';

// Types de fichiers acceptés
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
// Taille maximale : 5 Mo
const TAILLE_MAX = 5 * 1024 * 1024;

// Transforme une erreur en message lisible
function messageEnvoi(erreur) {
  // Erreur renvoyée par notre API (non connecté, service non configuré...)
  if (erreur.response) return extraireErreur(erreur);
  // Erreur réseau du navigateur (fetch)
  if (erreur instanceof TypeError) return "Impossible de joindre le service d'images. Vérifiez votre connexion.";
  // Message renvoyé par Cloudinary ou message par défaut
  return erreur.message || "Échec de l'envoi de l'image.";
}

// Champ de formulaire pour choisir une photo ou une affiche et l'envoyer
export default function ChampImage({ id, label, valeur, onChange, erreur }) {
  // true pendant l'envoi
  const [envoi, setEnvoi] = useState(false);
  // Erreur liée à l'envoi
  const [erreurEnvoi, setErreurEnvoi] = useState('');

  // Appelée quand l'utilisateur choisit un fichier
  async function choisir(e) {
    // Récupère le fichier choisi
    const fichier = e.target.files?.[0];
    // Vide le champ pour pouvoir rechoisir le même fichier plus tard
    e.target.value = '';
    // Aucun fichier : rien à faire
    if (!fichier) return;
    // Efface l'erreur précédente
    setErreurEnvoi('');
    // Contrôle le format
    if (!TYPES.includes(fichier.type)) {
      setErreurEnvoi('Format non accepté : utilisez une image JPG, PNG ou WebP.');
      return;
    }
    // Contrôle la taille
    if (fichier.size > TAILLE_MAX) {
      setErreurEnvoi('Image trop lourde : 5 Mo maximum.');
      return;
    }
    // Début de l'envoi
    setEnvoi(true);
    try {
      // Envoie l'image et récupère son adresse
      const adresse = await televerserImage(fichier);
      // Transmet l'adresse au formulaire
      onChange(adresse);
    } catch (e2) {
      // Affiche l'erreur
      setErreurEnvoi(messageEnvoi(e2));
    } finally {
      // Fin de l'envoi
      setEnvoi(false);
    }
  }

  // Message d'erreur affiché : celui de l'envoi, sinon celui de la validation du formulaire
  const message = erreurEnvoi || erreur;

  // Rend le champ
  return (
    <div className="champ champ-image">
      {/* Titre du champ */}
      <span className="champ-image__titre">{label}</span>
      {/* Aperçu de l'image choisie */}
      {valeur && <img className="champ-image__apercu" src={valeur} alt="Aperçu de l'image choisie" />}
      {/* Zone des boutons */}
      <div className="actions">
        {/* Vrai champ de fichier, masqué : le bouton ci-dessous lui est relié par son étiquette */}
        <input id={id} type="file" accept="image/jpeg,image/png,image/webp" className="visuellement-cache" onChange={choisir} disabled={envoi} />
        {/* Bouton qui ouvre le choix du fichier */}
        <label htmlFor={id} className="bouton bouton--simple">
          {envoi ? 'Envoi en cours…' : valeur ? "Changer l'image" : 'Choisir une image'}
        </label>
        {/* Retire l'image choisie */}
        {valeur && !envoi && (
          <button type="button" className="bouton bouton--simple" onClick={() => onChange('')}>
            Retirer
          </button>
        )}
      </div>
      {/* Consigne */}
      <p className="champ-image__aide">JPG, PNG ou WebP, 5 Mo maximum. Utilisez seulement une image dont vous avez le droit de vous servir.</p>
      {/* Message d'erreur */}
      {message && (
        <p className="champ__erreur" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}
