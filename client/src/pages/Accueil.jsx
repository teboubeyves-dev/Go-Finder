// Importe l'état local
import { useState } from 'react';
// Importe les outils de navigation
import { Link, useNavigate } from 'react-router-dom';
// Importe le hook de chargement de données
import useFetch from '../hooks/useFetch';
// Importe les appels API
import { listerCategories, listerLieux } from '../services/lieux.service';
import { listerEvenements } from '../services/evenements.service';
// Importe les composants d'affichage
import LieuCard from '../components/LieuCard';
import EvenementCard from '../components/EvenementCard';
import DetailModal from '../components/DetailModal';
import { Chargement, MessageErreur, Vide } from '../components/Etat';

// Page d'accueil
export default function Accueil() {
  // Texte tapé dans la barre de recherche
  const [recherche, setRecherche] = useState('');
  // Élément ouvert dans la fenêtre de détail : { type, id } ou null
  const [selection, setSelection] = useState(null);
  // Permet de changer de page par code
  const navigate = useNavigate();
  // Charge les catégories, les prochains événements et des lieux
  const categories = useFetch(() => listerCategories(), []);
  const evenements = useFetch(() => listerEvenements({ limite: 6 }), []);
  const lieux = useFetch(() => listerLieux({ limite: 6 }), []);

  // Envoie la recherche vers la page des lieux
  function rechercher(e) {
    // Empêche le rechargement de la page
    e.preventDefault();
    // Mot-clé nettoyé
    const texte = recherche.trim();
    // Navigue vers la liste filtrée
    navigate('/lieux' + (texte ? '?q=' + encodeURIComponent(texte) : ''));
  }

  // Rend la page
  return (
    <>
      {/* Bandeau d'accueil avec image de fond : la recherche est l'action principale */}
      <section className="hero">
        <div className="conteneur">
          {/* Titre principal */}
          <h1>Où sortir à N'Djamena ?</h1>
          {/* Sous-titre */}
          <p className="hero__texte">Restaurants, hôtels, bars, lounges et événements, au même endroit.</p>
          {/* Formulaire de recherche */}
          <form className="recherche" onSubmit={rechercher} role="search">
            {/* Étiquette masquée visuellement mais lue par les lecteurs d'écran */}
            <label htmlFor="recherche" className="visuellement-cache">
              Rechercher un lieu
            </label>
            {/* Saisie du mot-clé */}
            <input id="recherche" type="search" placeholder="Un restaurant, un hôtel, un quartier…" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
            {/* Bouton d'envoi */}
            <button type="submit" className="bouton bouton--jaune">
              Rechercher
            </button>
          </form>
        </div>
      </section>

      {/* Toutes les catégories, plus l'accès aux événements */}
      <section className="conteneur section" aria-labelledby="titre-categories">
        <h2 id="titre-categories">Explorer par catégorie</h2>
        <MessageErreur message={categories.error} />
        <ul className="tuiles">
          {/* Une tuile par catégorie de la base de données */}
          {(categories.data || []).map((c) => (
            <li key={c.id}>
              <Link className="tuile" to={'/lieux?categorieId=' + c.id}>
                {c.nom}
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
          {/* Tuile des événements */}
          <li>
            <Link className="tuile tuile--jaune" to="/evenements">
              Événements
              <span aria-hidden="true">→</span>
            </Link>
          </li>
        </ul>
      </section>

      {/* Prochains événements */}
      <section className="conteneur section">
        <div className="section__entete">
          <h2>Événements à venir</h2>
          <Link className="lien-pastille" to="/evenements">
            Tout voir
          </Link>
        </div>
        {/* États : chargement, erreur, vide */}
        {evenements.loading && <Chargement />}
        <MessageErreur message={evenements.error} />
        {!evenements.loading && !evenements.error && evenements.data?.data.length === 0 && <Vide texte="Aucun événement à venir pour le moment." />}
        {/* Grille : les événements sponsorisés ont une grande carte */}
        <div className="grille-cartes">
          {(evenements.data?.data || []).map((e) => (
            <EvenementCard key={e.id} evenement={e} grand={e.estSponsorise} onOpen={(id) => setSelection({ type: 'evenement', id })} />
          ))}
        </div>
      </section>

      {/* Lieux à découvrir */}
      <section className="conteneur section">
        <div className="section__entete">
          <h2>Lieux à découvrir</h2>
          <Link className="lien-pastille" to="/lieux">
            Tout voir
          </Link>
        </div>
        {/* États : chargement, erreur, vide */}
        {lieux.loading && <Chargement />}
        <MessageErreur message={lieux.error} />
        {!lieux.loading && !lieux.error && lieux.data?.data.length === 0 && <Vide texte="Aucun lieu n'est encore référencé." />}
        {/* Grille : les lieux de formule PREMIUM ont une grande carte */}
        <div className="grille-cartes">
          {(lieux.data?.data || []).map((l) => (
            <LieuCard key={l.id} lieu={l} grand={l.formule === 'PREMIUM'} onOpen={(id) => setSelection({ type: 'lieu', id })} />
          ))}
        </div>
      </section>

      {/* Fenêtre de détail, affichée seulement quand un élément est sélectionné */}
      {selection && <DetailModal type={selection.type} id={selection.id} onClose={() => setSelection(null)} />}
    </>
  );
}
