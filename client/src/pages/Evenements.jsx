// Importe l'état local
import { useState } from 'react';
// Importe la lecture et l'écriture des paramètres de l'adresse
import { useSearchParams } from 'react-router-dom';
// Importe le hook de chargement
import useFetch from '../hooks/useFetch';
// Importe l'appel API
import { listerEvenements } from '../services/evenements.service';
// Importe les composants d'affichage
import EvenementCard from '../components/EvenementCard';
import DetailModal from '../components/DetailModal';
import Pagination from '../components/Pagination';
import EvenementsPasses from '../components/EvenementsPasses';
import { Chargement, MessageErreur, Vide } from '../components/Etat';

// Page de la liste des événements à venir
export default function Evenements() {
  // La page courante vit dans l'adresse
  const [params, setParams] = useSearchParams();
  // Numéro de page (1 par défaut)
  const page = Number(params.get('page')) || 1;
  // Identifiant de l'événement ouvert dans la fenêtre de détail (null = aucun)
  const [selection, setSelection] = useState(null);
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
      {/* États : chargement, erreur, vide */}
      {resultat.loading && <Chargement />}
      <MessageErreur message={resultat.error} />
      {!resultat.loading && !resultat.error && resultat.data?.data.length === 0 && <Vide texte="Aucun événement à venir. Connectez-vous pour en proposer un." />}
      {/* Grille : les événements sponsorisés ont une grande carte */}
      <div className="grille-cartes">
        {(resultat.data?.data || []).map((e) => (
          <EvenementCard key={e.id} evenement={e} grand={e.estSponsorise} onOpen={setSelection} />
        ))}
      </div>
      {/* Navigation entre les pages */}
      <Pagination meta={resultat.data?.meta} onChange={changerPage} />
      {/* Événements passés, repliés par défaut */}
      <EvenementsPasses onOpen={setSelection} />
      {/* Fenêtre de détail */}
      {selection && <DetailModal type="evenement" id={selection} onClose={() => setSelection(null)} />}
    </div>
  );
}
