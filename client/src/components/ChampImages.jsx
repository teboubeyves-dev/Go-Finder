// Importe l'état local
import { useState } from 'react';
// Importe l'envoi d'image
import { televerserImage } from '../services/uploads.service';
// Importe les contrôles et messages communs
import { erreurFichier, messageEnvoi } from '../utils/images';

// Champ de formulaire pour ajouter PLUSIEURS photos supplémentaires
export default function ChampImages({ id, label, valeurs, onChange, max = 5 }) {
  // true pendant l'envoi
  const [envoi, setEnvoi] = useState(false);
  // Erreur liée à l'envoi
  const [erreurEnvoi, setErreurEnvoi] = useState('');

  // Appelée quand l'utilisateur choisit un ou plusieurs fichiers
  async function choisir(e) {
    // Liste des fichiers choisis
    const fichiers = Array.from(e.target.files || []);
    // Vide le champ pour pouvoir rechoisir les mêmes fichiers plus tard
    e.target.value = '';
    // Aucun fichier : rien à faire
    if (fichiers.length === 0) return;
    // Efface l'erreur précédente
    setErreurEnvoi('');
    // Nombre de photos qu'on peut encore ajouter
    const places = max - valeurs.length;
    // Trop de fichiers choisis d'un coup
    if (fichiers.length > places) {
      setErreurEnvoi('Vous pouvez encore ajouter ' + places + ' photo(s) (maximum ' + max + ').');
      return;
    }
    // Contrôle chaque fichier avant d'en envoyer un seul
    for (const fichier of fichiers) {
      const probleme = erreurFichier(fichier);
      if (probleme) {
        setErreurEnvoi(fichier.name + ' : ' + probleme);
        return;
      }
    }
    // Début de l'envoi
    setEnvoi(true);
    // Liste qui grossit au fil des envois réussis
    let courantes = [...valeurs];
    try {
      // Envoie les fichiers un par un
      for (const fichier of fichiers) {
        // Envoie l'image et récupère son adresse
        const adresse = await televerserImage(fichier);
        // Ajoute l'adresse et prévient le formulaire tout de suite, pour ne rien perdre si un envoi suivant échoue
        courantes = [...courantes, adresse];
        onChange(courantes);
      }
    } catch (e2) {
      // Affiche l'erreur
      setErreurEnvoi(messageEnvoi(e2));
    } finally {
      // Fin de l'envoi
      setEnvoi(false);
    }
  }

  // Rend le champ
  return (
    <div className="champ champ-image">
      {/* Titre du champ */}
      <span className="champ-image__titre">{label}</span>
      {/* Miniatures des photos déjà ajoutées, chacune avec un bouton pour la retirer */}
      {valeurs.length > 0 && (
        <ul className="champ-images__liste">
          {valeurs.map((adresse, i) => (
            <li key={adresse + i} className="champ-images__element">
              <img src={adresse} alt={'Photo supplémentaire ' + (i + 1)} />
              <button type="button" className="champ-images__retirer" aria-label={'Retirer la photo ' + (i + 1)} onClick={() => onChange(valeurs.filter((_, j) => j !== i))}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      {/* Zone du bouton */}
      <div className="actions">
        {/* Vrai champ de fichier, masqué, qui accepte plusieurs fichiers */}
        <input id={id} type="file" multiple accept="image/jpeg,image/png,image/webp" className="visuellement-cache" onChange={choisir} disabled={envoi || valeurs.length >= max} />
        {/* Bouton qui ouvre le choix des fichiers */}
        <label htmlFor={id} className={valeurs.length >= max ? 'bouton bouton--simple bouton--inactif' : 'bouton bouton--simple'}>
          {envoi ? 'Envoi en cours…' : 'Ajouter des photos'}
        </label>
      </div>
      {/* Compteur et consigne */}
      <p className="champ-image__aide">
        {valeurs.length} / {max} photos. JPG, PNG ou WebP, 5 Mo maximum chacune.
      </p>
      {/* Message d'erreur */}
      {erreurEnvoi && (
        <p className="champ__erreur" role="alert">
          {erreurEnvoi}
        </p>
      )}
    </div>
  );
}
