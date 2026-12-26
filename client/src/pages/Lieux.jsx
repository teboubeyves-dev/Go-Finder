// Importe l'état local
import { useState } from 'react';
// Importe la lecture et l'écriture des paramètres de l'adresse (?q=...)
import { useSearchParams } from 'react-router-dom';
// Importe le hook de chargement
import useFetch from '../hooks/useFetch';
// Importe les appels API
import { listerCategories, listerLieux } from '../services/lieux.service';
// Importe l'utilitaire qui retire les champs vides
import { sansVides } from '../utils/validators';
// Importe les composants d'affichage
import LieuCard from '../components/LieuCard';
import DetailModal from '../components/DetailModal';
import Pagination from '../components/Pagination';
import { Chargement, MessageErreur, Vide } from '../components/Etat';

// Page de la liste des lieux avec recherche et filtres
export default function Lieux() {
  // Les filtres vivent dans l'adresse : on peut partager un lien filtré
  const [params, setParams] = useSearchParams();
  // Lit chaque filtre dans l'adresse
  const q = params.get('q') || '';
  const categorieId = params.get('categorieId') || '';
  const quartier = params.get('quartier') || '';
  const page = Number(params.get('page')) || 1;
  // Valeurs tapées dans le formulaire, avant validation
  const [saisieQ, setSaisieQ] = useState(q);
  const [saisieQuartier, setSaisieQuartier] = useState(quartier);
  // Identifiant du lieu ouvert dans la fenêtre de détail (null = aucun)
  const [selection, setSelection] = useState(null);

  // Charge les catégories pour les boutons de filtre
  const categories = useFetch(() => listerCategories(), []);
  // Recharge les lieux quand un filtre change
  const resultat = useFetch(() => listerLieux(sansVides({ q, categorieId, quartier, page, limite: 12 })), [q, categorieId, quartier, page]);

  // Applique la recherche et le quartier (retour à la page 1)
  function appliquer(e) {
    // Empêche le rechargement de la page
    e.preventDefault();
    // Écrit les filtres dans l'adresse
    setParams(sansVides({ q: saisieQ.trim(), categorieId, quartier: saisieQuartier.trim() }));
  }

  // Choisit une catégorie (retour à la page 1)
  function choisirCategorie(id) {
    // Écrit la catégorie dans l'adresse
    setParams(sansVides({ q, categorieId: id, quartier }));
  }

  // Change de page en conservant les filtres
  function changerPage(numero) {
    // Écrit la page dans l'adresse
    setParams(sansVides({ q, categorieId, quartier, page: String(numero) }));
    // Remonte en haut de la page
    window.scrollTo({ top: 0 });
  }

  // Rend la page
  return (
    <div className="conteneur section">
      {/* Titre */}
      <h1>Les lieux</h1>
      {/* Formulaire de recherche */}
      <form className="filtres" onSubmit={appliquer} role="search">
        {/* Mot-clé */}
        <div className="champ">
          <label htmlFor="filtre-q">Mot-clé</label>
          <input id="filtre-q" type="search" value={saisieQ} onChange={(e) => setSaisieQ(e.target.value)} />
        </div>
        {/* Quartier */}
        <div className="champ">
          <label htmlFor="filtre-quartier">Quartier</label>
          <input id="filtre-quartier" type="text" value={saisieQuartier} onChange={(e) => setSaisieQuartier(e.target.value)} />
        </div>
        {/* Bouton d'envoi */}
        <button type="submit" className="bouton">
          Filtrer
        </button>
      </form>
      {/* Boutons de catégories */}
      <ul className="puces">
        {/* "Toutes" retire le filtre de catégorie */}
        <li>
          <button type="button" className={categorieId === '' ? 'puce puce--active' : 'puce'} onClick={() => choisirCategorie('')}>
            Toutes
          </button>
        </li>
        {/* Une puce par catégorie ; la catégorie active est mise en évidence */}
        {(categories.data || []).map((c) => (
          <li key={c.id}>
            <button type="button" className={categorieId === String(c.id) ? 'puce puce--active' : 'puce'} onClick={() => choisirCategorie(String(c.id))}>
              {c.nom}
            </button>
          </li>
        ))}
      </ul>
      {/* États : chargement, erreur, vide */}
      {resultat.loading && <Chargement />}
      <MessageErreur message={resultat.error} />
      {!resultat.loading && !resultat.error && resultat.data?.data.length === 0 && <Vide texte="Aucun lieu ne correspond à cette recherche. Essayez d'autres mots ou retirez un filtre." />}
      {/* Grille : les lieux de formule PREMIUM ont une grande carte */}
      <div className="grille-cartes">
        {(resultat.data?.data || []).map((l) => (
          <LieuCard key={l.id} lieu={l} grand={l.formule === 'PREMIUM'} onOpen={setSelection} />
        ))}
      </div>
      {/* Navigation entre les pages */}
      <Pagination meta={resultat.data?.meta} onChange={changerPage} />
      {/* Fenêtre de détail */}
      {selection && <DetailModal type="lieu" id={selection} onClose={() => setSelection(null)} />}
    </div>
  );
}
