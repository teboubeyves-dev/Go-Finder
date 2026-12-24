// Importe les liens
import { Link } from 'react-router-dom';
// Importe le hook de chargement
import useFetch from '../hooks/useFetch';
// Importe l'appel API
import { mesSoumissions } from '../services/evenements.service';
// Importe le formatage de date
import { formaterDate } from '../utils/format';
// Importe les messages d'état
import { Chargement, MessageErreur, Vide } from '../components/Etat';

// Texte affiché pour chaque statut
const LIBELLES = { EN_ATTENTE: 'En attente de validation', APPROUVE: 'Publié', REFUSE: 'Refusé' };

// Page qui liste les événements proposés par l'utilisateur
export default function MesSoumissions() {
  // Charge les soumissions
  const { data, loading, error } = useFetch(() => mesSoumissions(), []);

  // Rend la page
  return (
    <div className="conteneur section">
      <h1>Mes soumissions</h1>
      {/* États : chargement, erreur, vide */}
      {loading && <Chargement />}
      <MessageErreur message={error} />
      {!loading && !error && data?.length === 0 && (
        <Vide texte="Vous n'avez encore proposé aucun événement." />
      )}
      {/* Lien vers le formulaire */}
      <p>
        <Link to="/proposer-evenement">Proposer un événement</Link>
      </p>
      {/* Liste des soumissions */}
      <ul className="liste">
        {(data || []).map((e) => (
          <li key={e.id} className="liste__element">
            {/* Titre et date */}
            <strong>{e.titre}</strong>
            <span className="fiche__meta">{formaterDate(e.dateDebut)}</span>
            {/* Statut avec une classe de couleur */}
            <span className={'badge badge--' + e.statut.toLowerCase()}>{LIBELLES[e.statut]}</span>
            {/* Motif si l'événement a été refusé */}
            {e.statut === 'REFUSE' && e.motifRefus && <p>Motif : {e.motifRefus}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
