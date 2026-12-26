// Importe l'affichage des étoiles
import Etoiles from './Etoiles';
// Importe l'allègement des images
import { optimiserImage } from '../utils/format';

// Carte de lieu : image en fond, catégorie, nom, quartier et note
export default function LieuCard({ lieu, grand = false, onOpen }) {
  // Rend la carte ; "grand" sert aux lieux sponsors (formule PREMIUM)
  return (
    <article className={grand ? 'carte carte--grand' : 'carte'}>
      {/* Photo du lieu, ou un fond coloré avec l'initiale du nom */}
      {lieu.photo ? (
        <img className="carte__image" src={optimiserImage(lieu.photo, grand ? 1200 : 700)} alt="" loading="lazy" />
      ) : (
        <div className="carte__image carte__image--vide" aria-hidden="true">
          {/* Première lettre du nom, en grand */}
          <span className="carte__initiale">{lieu.nom.charAt(0).toUpperCase()}</span>
        </div>
      )}
      {/* Dégradé sombre pour la lisibilité */}
      <div className="carte__voile" aria-hidden="true" />
      {/* Bandeau du haut : catégorie à gauche, badge à droite */}
      <div className="carte__haut">
        {/* Catégorie du lieu */}
        <span className="carte__pastille">{lieu.categorie?.nom}</span>
        {/* Badge pour les lieux mis en avant */}
        {lieu.formule !== 'GRATUIT' && <span className="carte__pastille carte__pastille--jaune">Recommandé</span>}
      </div>
      {/* Bas de la carte : nom, quartier, note */}
      <div className="carte__bas">
        {/* Le nom est un bouton qui rend toute la carte cliquable */}
        <h3 className="carte__titre">
          <button type="button" className="carte__lien" onClick={() => onOpen(lieu.id)}>
            {lieu.nom}
          </button>
        </h3>
        {/* Quartier */}
        <p className="carte__meta">{lieu.quartier}</p>
        {/* Note moyenne */}
        <Etoiles note={lieu.noteMoyenne} nombre={lieu.nbAvis} />
      </div>
    </article>
  );
}
