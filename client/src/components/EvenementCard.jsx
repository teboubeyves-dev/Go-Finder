// Importe Link pour naviguer sans recharger la page
import { Link } from 'react-router-dom';
// Importe le formatage de date
import { formaterDate } from '../utils/format';

// Fiche résumée d'un événement dans une liste
export default function EvenementCard({ evenement }) {
  // Rend la fiche ; toute la carte est un lien vers le détail
  return (
    <Link to={'/evenements/' + evenement.id} className="fiche fiche--evenement">
      {/* Date mise en avant */}
      <p className="fiche__date">{formaterDate(evenement.dateDebut)}</p>
      {/* Titre de l'événement */}
      <h3>{evenement.titre}</h3>
      {/* Lieu et quartier */}
      <p className="fiche__meta">{[evenement.lieuNom, evenement.quartier].filter(Boolean).join(', ')}</p>
      {/* Prix s'il est renseigné */}
      {evenement.prix && <span className="badge">{evenement.prix}</span>}
      {/* Badge pour les événements sponsorisés */}
      {evenement.estSponsorise && <span className="badge badge--jaune">À la une</span>}
    </Link>
  );
}
