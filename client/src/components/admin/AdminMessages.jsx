// Importe l'état local
import { useState } from 'react';
// Importe le hook de chargement
import useFetch from '../../hooks/useFetch';
// Importe les appels API et l'extraction d'erreur
import { listerMessages, marquerLu } from '../../services/divers.service';
import { extraireErreur } from '../../services/api';
// Importe le formatage de date et les composants
import { formaterDate } from '../../utils/format';
import Pagination from '../Pagination';
import { Chargement, MessageErreur, Vide } from '../Etat';

// Onglet de lecture des messages de contact
export default function AdminMessages({ surChangement }) {
  // Page courante
  const [page, setPage] = useState(1);
  // Charge les messages
  const liste = useFetch(() => listerMessages({ page, limite: 10 }), [page]);
  // Erreur d'une action
  const [erreur, setErreur] = useState('');

  // Marque un message comme lu
  async function lire(id) {
    // Efface l'erreur précédente
    setErreur('');
    try {
      // Envoie l'action
      await marquerLu(id);
      // Recharge la liste
      liste.recharger();
      // Met à jour les compteurs
      surChangement();
    } catch (e) {
      // Affiche l'erreur
      setErreur(extraireErreur(e));
    }
  }

  // Rend l'onglet
  return (
    <section>
      <h2>Messages</h2>
      {/* États : chargement, erreurs, vide */}
      {liste.loading && !liste.data && <Chargement />}
      <MessageErreur message={liste.error || erreur} />
      {liste.data?.data.length === 0 && <Vide texte="Aucun message reçu." />}
      <ul className="liste">
        {(liste.data?.data || []).map((m) => (
          <li key={m.id} className="liste__element">
            {/* Expéditeur et date */}
            <strong>{m.nom}</strong>
            <span className="fiche__meta">
              <a href={'mailto:' + m.email}>{m.email}</a>, {formaterDate(m.envoyeLe)}
            </span>
            {/* Sujet et contenu */}
            {m.sujet && <em>{m.sujet}</em>}
            <p>{m.message}</p>
            {/* Statut de lecture et action */}
            {m.estLu ? (
              <span className="badge">Lu</span>
            ) : (
              <button type="button" className="bouton bouton--simple" onClick={() => lire(m.id)}>
                Marquer comme lu
              </button>
            )}
          </li>
        ))}
      </ul>
      {/* Navigation entre les pages */}
      <Pagination meta={liste.data?.meta} onChange={setPage} />
    </section>
  );
}
