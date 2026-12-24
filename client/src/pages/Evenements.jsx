// Importe la lecture et l'écriture des paramètres de l'adresse
import { useSearchParams } from 'react-router-dom';
// Importe le hook de chargement
import useFetch from '../hooks/useFetch';
// Importe l'appel API
import { listerEvenements } from '../services/evenements.service';
// Importe les composants d'affichage
import EvenementCard from '../components/EvenementCard';
import Pagination from '../components/Pagination';
import { Chargement, MessageErreur, Vide } from '../components/Etat';

// Page de la liste des événements à venir
export default function Evenements() {
  // La page courante vit dans l'adresse
  const [params, setParams] = useSearchParams();
  // Numéro de page (1 par défaut)
  const page = Number(params.get('page')) || 1;
  // Recharge la liste quand la page change
  const resultat = useFetch(() => listerEvenements({ page, limite: 12 }), [page]);

  // Change de page
  function changerPage(numero) {
    // Écrit la page dans l'adresse
    setParams({ page: String(numero) });
    // Remonte en haut de la page
    window.scrollTo({ top: 0 });
  }

  // Rend la page
  return (
    <div className="conteneur section">
      {/* Titre */}
      <h1>Événements à venir</h1>
      {/* États : chargement, erreur, vide, liste */}
      {resultat.loading && <Chargement />}
      <MessageErreur message={resultat.error} />
      {!resultat.loading && !resultat.error && resultat.data?.data.length === 0 && <Vide texte="Aucun événement à venir. Connectez-vous pour en proposer un." />}
      <div className="grille">
        {(resultat.data?.data || []).map((e) => (
          <EvenementCard key={e.id} evenement={e} />
        ))}
      </div>
      {/* Navigation entre les pages */}
      <Pagination meta={resultat.data?.meta} onChange={changerPage} />
    </div>
  );
}
