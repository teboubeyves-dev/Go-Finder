// Importe Link pour naviguer sans recharger la page
import { Link } from 'react-router-dom';
// Importe l'affichage des étoiles
import Etoiles from './Etoiles';

// Fiche résumée d'un lieu dans une liste
export default function LieuCard({ lieu }) {
  // Rend la fiche ; toute la carte est un lien vers le détail
  return (
    <Link to={'/lieux/' + lieu.id} className="fiche">
      {/* Photo si elle existe, sinon un bloc coloré avec l'icône de la catégorie */}
      {lieu.photo ? (
        <img className="fiche__image" src={lieu.photo} alt="" loading="lazy" />
      ) : (
        <div className="fiche__image fiche__image--vide" aria-hidden="true">
          {lieu.nom.charAt(0).toUpperCase()}
        </div>
      )}
      {/* Contenu textuel de la fiche */}
      <div className="fiche__corps">
        {/* Nom du lieu */}
        <h3>{lieu.nom}</h3>
        {/* Catégorie et quartier */}
        <p className="fiche__meta">
          {lieu.categorie?.nom}
          {lieu.quartier ? ', ' + lieu.quartier : ''}
        </p>
        {/* Note moyenne */}
        <Etoiles note={lieu.noteMoyenne} nombre={lieu.nbAvis} />
        {/* Badge pour les formules mises en avant */}
        {lieu.formule !== 'GRATUIT' && <span className="badge badge--jaune">Recommandé</span>}
      </div>
    </Link>
  );
}
