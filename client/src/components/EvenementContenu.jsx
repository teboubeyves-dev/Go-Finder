// Importe les liens
import { Link } from 'react-router-dom';
// Importe le hook de chargement
import useFetch from '../hooks/useFetch';
// Importe l'appel API
import { obtenirEvenement } from '../services/evenements.service';
// Importe les utilitaires et composants
import { etiquetteDate, formaterDate, lienItineraire } from '../utils/format';
import { rassemblerImages } from '../utils/images';
import { Chargement, MessageErreur } from './Etat';
import Galerie from './Galerie';

// Contenu détaillé d'un événement : titre, description, dates, lieu, prix, billetterie (cahier des charges F-11)
export default function EvenementContenu({ id, dansModale = false }) {
  // Charge l'événement
  const { data: evenement, loading, error } = useFetch(() => obtenirEvenement(id), [id]);

  // Chargement en cours
  if (loading) return <div className="contenu__corps"><Chargement /></div>;
  // Erreur ou événement absent
  if (error || !evenement) return <div className="contenu__corps"><MessageErreur message={error || 'Événement introuvable.'} /></div>;

  // Le titre est un h2 dans la fenêtre, un h1 sur une page dédiée
  const Titre = dansModale ? 'h2' : 'h1';
  // Étiquette de proximité
  const etiquette = etiquetteDate(evenement.dateDebut, evenement.dateFin);
  // Lien d'itinéraire construit avec les informations connues
  const itineraire = lienItineraire([evenement.lieuNom, evenement.adresse, evenement.quartier, "N'Djamena"]);

  // Rend le contenu : visuel à gauche, informations à droite sur grand écran
  return (
    <div className="contenu">
      {/* Colonne visuelle : galerie d'affiches et de photos, affichées en entier */}
      <div className="contenu__visuel">
        <Galerie images={rassemblerImages(evenement.photo, evenement.photos)} alt={'Affiche : ' + evenement.titre} initiale={evenement.titre.charAt(0).toUpperCase()} ajuster="contain" />
      </div>
      {/* Colonne des informations */}
      <div className="contenu__corps">
        {/* Badges : type, proximité, mise à la une */}
        <p>
          <span className="badge">Événement</span>
          {etiquette && <span className="badge">{etiquette}</span>}
          {evenement.estSponsorise && <span className="badge badge--jaune">À la une</span>}
        </p>
        {/* Titre */}
        <Titre>{evenement.titre}</Titre>
        {/* Description */}
        <p>{evenement.description}</p>
        {/* Informations pratiques : seuls les champs renseignés sont affichés */}
        <dl className="infos">
          <dt>Début</dt>
          <dd>{formaterDate(evenement.dateDebut)}</dd>
          {evenement.dateFin && (
            <>
              <dt>Fin</dt>
              <dd>{formaterDate(evenement.dateFin)}</dd>
            </>
          )}
          {evenement.lieuNom && (
            <>
              <dt>Lieu</dt>
              <dd>{evenement.lieuNom}</dd>
            </>
          )}
          {evenement.adresse && (
            <>
              <dt>Adresse</dt>
              <dd>{evenement.adresse}</dd>
            </>
          )}
          {evenement.quartier && (
            <>
              <dt>Quartier</dt>
              <dd>{evenement.quartier}</dd>
            </>
          )}
          {evenement.prix && (
            <>
              <dt>Tarif</dt>
              <dd>{evenement.prix}</dd>
            </>
          )}
        </dl>
        {/* Boutons d'action */}
        <div className="actions">
          {/* Ouvre Google Maps */}
          <a className="bouton" href={itineraire} target="_blank" rel="noopener noreferrer">
            Itinéraire
          </a>
          {/* Lien de billetterie s'il existe */}
          {evenement.lienBilletterie && (
            <a className="bouton bouton--jaune" href={evenement.lienBilletterie} target="_blank" rel="noopener noreferrer">
              Réserver ma place
            </a>
          )}
          {/* Dans la fenêtre : lien vers la page dédiée, partageable */}
          {dansModale && (
            <Link className="bouton bouton--simple" to={'/evenements/' + id}>
              Ouvrir la page
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
