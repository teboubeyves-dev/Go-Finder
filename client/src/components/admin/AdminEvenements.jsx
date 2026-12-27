// Importe l'état local
import { useState } from 'react';
// Importe le hook de chargement
import useFetch from '../../hooks/useFetch';
// Importe les appels API et l'extraction d'erreur
import { changerSponsoring, changerStatut, listerEvenementsAdmin, supprimerEvenement } from '../../services/evenements.service';
import { extraireErreur } from '../../services/api';
// Importe le formatage de date et les composants
import { formaterDate } from '../../utils/format';
import Champ from '../Champ';
import { Chargement, MessageErreur, Vide } from '../Etat';

// Filtres disponibles : [valeur du statut, libellé]
const FILTRES = [
  ['EN_ATTENTE', 'À valider'],
  ['APPROUVE', 'Publiés'],
  ['REFUSE', 'Refusés'],
];

// Onglet de modération et de mise à la une des événements
export default function AdminEvenements({ surChangement }) {
  // Statut affiché dans la liste
  const [statut, setStatut] = useState('EN_ATTENTE');
  // Charge les événements du statut choisi (20 maximum)
  const liste = useFetch(() => listerEvenementsAdmin({ statut, limite: 20 }), [statut]);
  // Identifiant de l'événement en cours de refus (null = aucun)
  const [refusId, setRefusId] = useState(null);
  // Motif de refus saisi
  const [motif, setMotif] = useState('');
  // Identifiant de l'événement dont la suppression attend confirmation (null = aucun)
  const [suppressionId, setSuppressionId] = useState(null);
  // Erreur et état d'une action
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);

  // Exécute une action, puis recharge la liste et les compteurs
  async function agir(action) {
    // Efface l'erreur précédente
    setErreur('');
    // Bloque les boutons
    setEnCours(true);
    try {
      // Lance l'action
      await action();
      // Ferme le champ de motif
      setRefusId(null);
      // Ferme la confirmation de suppression
      setSuppressionId(null);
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
      <h2>Événements</h2>
      {/* Choix du statut affiché ; aria-pressed indique le filtre actif */}
      <div className="onglets">
        {FILTRES.map(([valeur, libelle]) => (
          <button key={valeur} type="button" className="puce" aria-pressed={statut === valeur} onClick={() => setStatut(valeur)}>
            {libelle}
          </button>
        ))}
      </div>
      {/* États : chargement, erreurs, vide */}
      {liste.loading && !liste.data && <Chargement />}
      <MessageErreur message={liste.error || erreur} />
      {liste.data?.data.length === 0 && <Vide texte="Aucun événement dans cette catégorie." />}
      <ul className="liste">
        {(liste.data?.data || []).map((e) => (
          <li key={e.id} className="liste__element">
            {/* Titre, date et auteur */}
            <strong>{e.titre}</strong>
            <span className="fiche__meta">{formaterDate(e.dateDebut)}</span>
            <span className="fiche__meta">
              Proposé par {e.auteur.prenom} {e.auteur.nom} ({e.auteur.email})
            </span>
            {/* Badge de mise à la une */}
            {e.estSponsorise && <span className="badge badge--jaune">À la une</span>}
            {/* Description */}
            <p>{e.description}</p>
            {/* Motif d'un refus passé */}
            {e.statut === 'REFUSE' && e.motifRefus && <p>Motif du refus : {e.motifRefus}</p>}
            {/* Saisie du motif si un refus est en cours sur cet événement */}
            {refusId === e.id ? (
              <div className="formulaire">
                <Champ id={'motif-' + e.id} label="Motif du refus" valeur={motif} onChange={(ev) => setMotif(ev.target.value)} />
                <div className="actions">
                  {/* Confirme le refus (le motif est obligatoire) */}
                  <button type="button" className="bouton bouton--danger" disabled={enCours || !motif.trim()} onClick={() => agir(() => changerStatut(e.id, { statut: 'REFUSE', motifRefus: motif.trim() }))}>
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
                {/* Approuver : possible pour un événement en attente ou refusé */}
                {e.statut !== 'APPROUVE' && (
                  <button type="button" className="bouton" disabled={enCours} onClick={() => agir(() => changerStatut(e.id, { statut: 'APPROUVE' }))}>
                    Approuver
                  </button>
                )}
                {/* Refuser : seulement pour un événement en attente */}
                {e.statut === 'EN_ATTENTE' && (
                  <button type="button" className="bouton bouton--simple" disabled={enCours} onClick={() => { setRefusId(e.id); setMotif(''); }}>
                    Refuser
                  </button>
                )}
                {/* Mise à la une (grande carte) : seulement pour un événement publié */}
                {e.statut === 'APPROUVE' && (
                  <button type="button" className="bouton bouton--jaune" disabled={enCours} onClick={() => agir(() => changerSponsoring(e.id, !e.estSponsorise))}>
                    {e.estSponsorise ? 'Retirer de la une' : 'Mettre à la une'}
                  </button>
                )}
                {/* Suppression définitive, en deux temps pour éviter les erreurs */}
                {suppressionId === e.id ? (
                  <>
                    {/* Confirme la suppression */}
                    <button type="button" className="bouton bouton--danger" disabled={enCours} onClick={() => agir(() => supprimerEvenement(e.id))}>
                      Confirmer la suppression
                    </button>
                    {/* Annule la suppression */}
                    <button type="button" className="bouton bouton--simple" onClick={() => setSuppressionId(null)}>
                      Annuler
                    </button>
                  </>
                ) : (
                  /* Demande la confirmation */
                  <button type="button" className="bouton bouton--simple" disabled={enCours} onClick={() => setSuppressionId(e.id)}>
                    Supprimer
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
