// Importe l'état local
import { useState } from 'react';
// Importe le hook de chargement
import useFetch from '../hooks/useFetch';
// Importe l'appel API des compteurs
import { statsAdmin } from '../services/divers.service';
// Importe les onglets
import AdminEvenements from '../components/admin/AdminEvenements';
import AdminLieux from '../components/admin/AdminLieux';
import AdminMessages from '../components/admin/AdminMessages';
import { MessageErreur } from '../components/Etat';

// Page du tableau de bord administrateur
export default function Admin() {
  // Onglet affiché
  const [onglet, setOnglet] = useState('evenements');
  // Charge les compteurs ; recharger() les met à jour après une action
  const stats = useFetch(() => statsAdmin(), []);
  // Compteurs reçus (objet vide tant qu'ils ne sont pas chargés)
  const s = stats.data || {};

  // Liste des compteurs à afficher : [libellé, valeur]
  const compteurs = [
    ['À valider', s.evenementsEnAttente],
    ['Messages non lus', s.messagesNonLus],
    ['Abonnés', s.abonnesActifs],
    ['Lieux', s.lieux],
    ['Utilisateurs', s.utilisateurs],
  ];

  // Rend la page
  return (
    <div className="conteneur section">
      <h1>Administration</h1>
      {/* Erreur éventuelle des compteurs */}
      <MessageErreur message={stats.error} />
      {/* Compteurs */}
      <dl className="compteurs">
        {compteurs.map(([libelle, valeur]) => (
          <div key={libelle} className="compteur">
            <dt>{libelle}</dt>
            <dd>{valeur ?? '…'}</dd>
          </div>
        ))}
      </dl>
      {/* Boutons des onglets ; aria-pressed indique l'onglet actif */}
      <div className="onglets">
        <button type="button" className="puce" aria-pressed={onglet === 'evenements'} onClick={() => setOnglet('evenements')}>
          Événements
        </button>
        <button type="button" className="puce" aria-pressed={onglet === 'lieux'} onClick={() => setOnglet('lieux')}>
          Lieux
        </button>
        <button type="button" className="puce" aria-pressed={onglet === 'messages'} onClick={() => setOnglet('messages')}>
          Messages
        </button>
      </div>
      {/* Contenu de l'onglet actif */}
      {onglet === 'evenements' && <AdminEvenements surChangement={stats.recharger} />}
      {onglet === 'lieux' && <AdminLieux surChangement={stats.recharger} />}
      {onglet === 'messages' && <AdminMessages surChangement={stats.recharger} />}
    </div>
  );
}
