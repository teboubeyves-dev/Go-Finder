// Importe la lecture de l'identifiant dans l'adresse et les liens
import { Link, useParams } from 'react-router-dom';
// Importe le hook de chargement
import useFetch from '../hooks/useFetch';
// Importe l'appel API
import { obtenirEvenement } from '../services/evenements.service';
// Importe le formatage de date
import { formaterDate } from '../utils/format';
// Importe les messages d'état
import { Chargement, MessageErreur } from '../components/Etat';

// Page de détail d'un événement
export default function EvenementDetail() {
  // Lit l'identifiant dans l'adresse
  const { id } = useParams();
  // Charge l'événement
  const { data: evenement, loading, error } = useFetch(() => obtenirEvenement(id), [id]);

  // Chargement en cours
  if (loading) return <div className="conteneur section"><Chargement /></div>;
  // Erreur ou événement absent
  if (error || !evenement) return <div className="conteneur section"><MessageErreur message={error || 'Événement introuvable.'} /><Link to="/evenements">Retour aux événements</Link></div>;

  // Rend la page
  return (
    <div className="conteneur section detail">
      {/* Lien de retour */}
      <Link to="/evenements">Retour aux événements</Link>
      {/* Photo si elle existe */}
      {evenement.photo && <img className="detail__image" src={evenement.photo} alt="" />}
      {/* Titre */}
      <h1>{evenement.titre}</h1>
      {/* Date de début */}
      <p className="fiche__date">{formaterDate(evenement.dateDebut)}</p>
      {/* Description */}
      <p>{evenement.description}</p>
      {/* Informations pratiques : seuls les champs renseignés sont affichés */}
      <dl className="infos">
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
            <dt>Prix</dt>
            <dd>{evenement.prix}</dd>
          </>
        )}
      </dl>
      {/* Lien de billetterie s'il existe */}
      {evenement.lienBilletterie && (
        <a className="bouton" href={evenement.lienBilletterie} target="_blank" rel="noopener noreferrer">
          Réserver ma place
        </a>
      )}
    </div>
  );
}
