// Importe l'état local
import { useState } from 'react';
// Importe le hook de chargement
import useFetch from '../hooks/useFetch';
// Importe l'appel API
import { listerEvenementsPasses } from '../services/evenements.service';
// Importe les composants d'affichage
import EvenementCard from './EvenementCard';
import Pagination from './Pagination';
import { Chargement, MessageErreur, Vide } from './Etat';

// Liste paginée des événements passés ; elle ne charge les données qu'à l'ouverture
function ListePasses({ onOpen }) {
  // Page courante
  const [page, setPage] = useState(1);
  // Charge les événements passés de la page courante
  const resultat = useFetch(() => listerEvenementsPasses({ page, limite: 12 }), [page]);

  // Rend la liste
  return (
    <>
      {/* États : chargement, erreur, vide */}
      {resultat.loading && <Chargement />}
      <MessageErreur message={resultat.error} />
      {!resultat.loading && !resultat.error && resultat.data?.data.length === 0 && <Vide texte="Aucun événement passé pour le moment." />}
      {/* Grille de cartes, toutes de taille normale */}
      <div className="grille-cartes">
        {(resultat.data?.data || []).map((e) => (
          <EvenementCard key={e.id} evenement={e} onOpen={onOpen} />
        ))}
      </div>
      {/* Navigation entre les pages */}
      <Pagination meta={resultat.data?.meta} onChange={setPage} />
    </>
  );
}

// Section "Événements passés", repliée par défaut
export default function EvenementsPasses({ onOpen }) {
  // Mémorise si la section est ouverte
  const [ouvert, setOuvert] = useState(false);

  // Rend la section
  return (
    <section className="section-passes">
      {/* Titre */}
      <h2>Événements passés</h2>
      {/* Bouton qui ouvre ou ferme la liste ; aria-expanded informe les lecteurs d'écran */}
      <button type="button" className="bouton bouton--simple" aria-expanded={ouvert} onClick={() => setOuvert(!ouvert)}>
        {ouvert ? 'Masquer les événements passés' : 'Voir les événements passés'}
      </button>
      {/* La liste n'est chargée que lorsque la section est ouverte */}
      {ouvert && <ListePasses onOpen={onOpen} />}
    </section>
  );
}
