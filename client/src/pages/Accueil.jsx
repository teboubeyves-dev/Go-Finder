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
import { Chargement, MessageErreur, Vide } from '../components/Etat';

// Page d'accueil
export default function Accueil() {
  // Texte tapé dans la barre de recherche
  const [recherche, setRecherche] = useState('');
  // Permet de changer de page par code
  const navigate = useNavigate();
  // Charge les catégories, les 3 prochains événements et 6 lieux
  const categories = useFetch(() => listerCategories(), []);
  const evenements = useFetch(() => listerEvenements({ limite: 3 }), []);
  const lieux = useFetch(() => listerLieux({ limite: 6 }), []);

  // Envoie la recherche vers la page des lieux
  function rechercher(e) {
    // Empêche le rechargement de la page
    e.preventDefault();
    // Construit l'adresse avec le mot-clé si présent
    const texte = recherche.trim();
    // Navigue vers la liste filtrée
    navigate('/lieux' + (texte ? '?q=' + encodeURIComponent(texte) : ''));
  }

  // Rend la page
  return (
    <>
      {/* Bandeau d'accueil : la recherche est l'action principale */}
      <section className="hero">
        <div className="conteneur">
          {/* Titre principal */}
          <h1>Où sortir à N'Djamena ?</h1>
          {/* Sous-titre */}
          <p className="hero__texte">Restaurants, hôtels, détente et événements, au même endroit.</p>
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
          {/* Raccourcis vers les catégories */}
          <ul className="puces">
            {(categories.data || []).map((c) => (
              <li key={c.id}>
                <Link to={'/lieux?categorieId=' + c.id}>
                  {c.icone} {c.nom}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Prochains événements */}
      <section className="conteneur section">
        <div className="section__entete">
          <h2>Prochains événements</h2>
          <Link to="/evenements">Tout voir</Link>
        </div>
        {/* États : chargement, erreur, vide, liste */}
        {evenements.loading && <Chargement />}
        <MessageErreur message={evenements.error} />
        {!evenements.loading && !evenements.error && evenements.data?.data.length === 0 && <Vide texte="Aucun événement à venir pour le moment." />}
        <div className="grille">
          {(evenements.data?.data || []).map((e) => (
            <EvenementCard key={e.id} evenement={e} />
          ))}
        </div>
      </section>

      {/* Lieux à découvrir */}
      <section className="conteneur section">
        <div className="section__entete">
          <h2>Lieux à découvrir</h2>
          <Link to="/lieux">Tout voir</Link>
        </div>
        {/* États : chargement, erreur, vide, liste */}
        {lieux.loading && <Chargement />}
        <MessageErreur message={lieux.error} />
        {!lieux.loading && !lieux.error && lieux.data?.data.length === 0 && <Vide texte="Aucun lieu n'est encore référencé." />}
        <div className="grille">
          {(lieux.data?.data || []).map((l) => (
            <LieuCard key={l.id} lieu={l} />
          ))}
        </div>
      </section>
    </>
  );
}
