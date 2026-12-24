// Importe l'état local
import { useState } from 'react';
// Importe le hook de chargement
import useFetch from '../../hooks/useFetch';
// Importe les appels API et l'extraction d'erreur
import { changerStatut, listerEvenementsAdmin } from '../../services/evenements.service';
import { extraireErreur } from '../../services/api';
// Importe le formatage de date et les composants
import { formaterDate } from '../../utils/format';
import Champ from '../Champ';
import { Chargement, MessageErreur, Vide } from '../Etat';

// Onglet de modération des événements en attente
export default function AdminEvenements({ surChangement }) {
  // Charge les événements en attente (20 maximum)
  const liste = useFetch(() => listerEvenementsAdmin({ statut: 'EN_ATTENTE', limite: 20 }), []);
  // Identifiant de l'événement en cours de refus (null = aucun)
  const [refusId, setRefusId] = useState(null);
  // Motif de refus saisi
  const [motif, setMotif] = useState('');
  // Erreur et état d'une action
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);

  // Applique une décision (approuver ou refuser)
  async function decider(id, donnees) {
    // Efface l'erreur précédente
    setErreur('');
    // Bloque les boutons
    setEnCours(true);
    try {
      // Envoie la décision
      await changerStatut(id, donnees);
      // Ferme le champ de motif
      setRefusId(null);
      setMotif('');
      // Recharge la liste
      liste.recharger();
      // Prévient le tableau de bord de mettre à jour ses compteurs
      surChangement();
    } catch (e) {
      // Affiche l'erreur
      setErreur(extraireErreur(e));
    } finally {
      // Débloque les boutons
      setEnCours(false);
    }
  }

  // Rend l'onglet
  return (
    <section>
      <h2>Événements à valider</h2>
      {/* États : chargement, erreurs, vide */}
      {liste.loading && !liste.data && <Chargement />}
      <MessageErreur message={liste.error || erreur} />
      {liste.data?.data.length === 0 && <Vide texte="Aucun événement en attente. Tout est à jour." />}
      <ul className="liste">
        {(liste.data?.data || []).map((e) => (
          <li key={e.id} className="liste__element">
            {/* Titre, date et auteur */}
            <strong>{e.titre}</strong>
            <span className="fiche__meta">{formaterDate(e.dateDebut)}</span>
            <span className="fiche__meta">Proposé par {e.auteur.prenom} {e.auteur.nom} ({e.auteur.email})</span>
            {/* Description */}
            <p>{e.description}</p>
            {/* Boutons de décision, ou saisie du motif si un refus est en cours */}
            {refusId === e.id ? (
              <div className="formulaire">
                <Champ id={'motif-' + e.id} label="Motif du refus" valeur={motif} onChange={(ev) => setMotif(ev.target.value)} />
                <div className="actions">
                  {/* Confirme le refus (le motif est obligatoire) */}
                  <button type="button" className="bouton bouton--danger" disabled={enCours || !motif.trim()} onClick={() => decider(e.id, { statut: 'REFUSE', motifRefus: motif.trim() })}>
                    Confirmer le refus
                  </button>
                  {/* Annule le refus */}
                  <button type="button" className="bouton bouton--simple" onClick={() => setRefusId(null)}>
                    Annuler
                  </button>
                </div>
              </div>
            ) : (
              <div className="actions">
                {/* Approuve l'événement */}
                <button type="button" className="bouton" disabled={enCours} onClick={() => decider(e.id, { statut: 'APPROUVE' })}>
                  Approuver
                </button>
                {/* Ouvre la saisie du motif */}
                <button type="button" className="bouton bouton--simple" disabled={enCours} onClick={() => { setRefusId(e.id); setMotif(''); }}>
                  Refuser
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
