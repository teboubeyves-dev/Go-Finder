// Importe les fonctions de formatage de date
import { etiquetteDate, jourMois, optimiserImage } from '../utils/format';

// Carte d'événement : image en fond, badge de date, titre et informations par-dessus
export default function EvenementCard({ evenement, grand = false, onOpen }) {
  // Jour et mois pour le badge
  const { jour, mois } = jourMois(evenement.dateDebut);
  // Étiquette "Demain", "J-2", "En cours"...
  const etiquette = etiquetteDate(evenement.dateDebut, evenement.dateFin);
  // Une étiquette vide signifie que l'événement est terminé
  const termine = etiquette === '';

  // Rend la carte ; la classe "grand" en fait une carte mise en avant (sponsor)
  return (
    <article className={'carte' + (grand ? ' carte--grand' : '') + (termine ? ' carte--termine' : '')}>
      {/* Image de l'événement, ou un fond coloré s'il n'y en a pas */}
      {evenement.photo ? <img className="carte__image" src={optimiserImage(evenement.photo, grand ? 1200 : 700)} alt="" loading="lazy" /> : <div className="carte__image carte__image--vide" aria-hidden="true" />}
      {/* Dégradé sombre qui rend le texte lisible sur n'importe quelle image */}
      <div className="carte__voile" aria-hidden="true" />
      {/* Bandeau du haut : date à gauche, étiquettes à droite */}
      <div className="carte__haut">
        {/* Groupe date + étiquette de proximité */}
        <div className="carte__groupe">
          {/* Badge de date */}
          <div className="carte__date">
            <strong>{jour}</strong>
            <span>{mois}</span>
          </div>
          {/* Étiquette de proximité, ou "Terminé" pour un événement passé */}
          <span className="carte__pastille">{termine ? 'Terminé' : etiquette}</span>
        </div>
        {/* Badge réservé aux événements sponsorisés */}
        {evenement.estSponsorise && <span className="carte__pastille carte__pastille--jaune">À la une</span>}
      </div>
      {/* Bas de la carte : titre, lieu, prix */}
      <div className="carte__bas">
        {/* Le titre est un bouton : toute la carte devient cliquable grâce au style */}
        <h3 className="carte__titre">
          <button type="button" className="carte__lien" onClick={() => onOpen(evenement.id)}>
            {evenement.titre}
          </button>
        </h3>
        {/* Lieu et quartier */}
        <p className="carte__meta">{[evenement.lieuNom, evenement.quartier].filter(Boolean).join(', ')}</p>
        {/* Prix s'il est renseigné */}
        <div className="carte__tags">{evenement.prix && <span className="carte__pastille carte__pastille--jaune">{evenement.prix}</span>}</div>
      </div>
    </article>
  );
}
