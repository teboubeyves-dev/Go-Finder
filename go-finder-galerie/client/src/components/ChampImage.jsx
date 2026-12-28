// Importe l'état local
import { useState } from 'react';
// Importe l'envoi d'image
import { televerserImage } from '../services/uploads.service';
// Importe les contrôles et messages communs
import { erreurFichier, messageEnvoi } from '../utils/images';

// Champ de formulaire pour choisir UNE photo ou une affiche et l'envoyer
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
    // Contrôle le format et la taille
    const probleme = erreurFichier(fichier);
    if (probleme) {
      setErreurEnvoi(probleme);
      return;
    }
    // Début de l'envoi
    setEnvoi(true);
    try {
      // Envoie l'image et transmet son adresse au formulaire
      onChange(await televerserImage(fichier));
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
