// Importe l'état local
import { useState } from 'react';
// Importe le hook de chargement
import useFetch from '../../hooks/useFetch';
// Importe les appels API et l'extraction d'erreur
import { creerLieu, listerCategories, listerLieuxAdmin, modifierLieu, supprimerLieu } from '../../services/lieux.service';
import { extraireErreur } from '../../services/api';
// Importe les utilitaires et composants
import { sansVides, urlValide } from '../../utils/validators';
import Champ from '../Champ';
import ChampImage from '../ChampImage';
import ChampImages from '../ChampImages';
import Pagination from '../Pagination';
import { Chargement, MessageErreur, Vide } from '../Etat';

// Valeurs initiales du formulaire d'ajout
const VIDE = { nom: '', categorieId: '', quartier: '', adresse: '', telephone: '', description: '', photo: '', photos: [] };

// Onglet de gestion des lieux
export default function AdminLieux({ surChangement }) {
  // Page courante de la liste
  const [page, setPage] = useState(1);
  // Charge la liste des lieux (masqués inclus) et les catégories
  const liste = useFetch(() => listerLieuxAdmin({ page, limite: 10 }), [page]);
  const categories = useFetch(() => listerCategories(), []);
  // Valeurs et erreurs du formulaire d'ajout
  const [valeurs, setValeurs] = useState(VIDE);
  const [erreurs, setErreurs] = useState({});
  // Erreur d'une action
  const [erreur, setErreur] = useState('');
  // Identifiant du lieu dont la suppression attend confirmation
  const [confirmId, setConfirmId] = useState(null);

  // Met à jour le champ modifié
  const modifier = (e) => setValeurs({ ...valeurs, [e.target.name]: e.target.value });

  // Recharge la liste et les compteurs après une action réussie
  function apresAction() {
    // Recharge la liste
    liste.recharger();
    // Met à jour le tableau de bord
    surChangement();
  }

  // Ajoute un lieu
  async function ajouter(e) {
    // Empêche le rechargement de la page
    e.preventDefault();
    // Efface l'erreur précédente
    setErreur('');
    // Valide les champs obligatoires
    const problemes = {};
    if (valeurs.nom.trim().length < 2) problemes.nom = 'Le nom doit contenir au moins 2 caractères.';
    if (!valeurs.categorieId) problemes.categorieId = 'Choisissez une catégorie.';
    if (valeurs.photo && !urlValide(valeurs.photo)) problemes.photo = 'Saisissez une adresse web complète (https://...).';
    // Affiche les erreurs
    setErreurs(problemes);
    // Stoppe s'il y a des erreurs
    if (Object.keys(problemes).length > 0) return;
    try {
      // Envoie le lieu avec la catégorie en nombre et sans champ vide
      await creerLieu(sansVides({ ...valeurs, nom: valeurs.nom.trim(), categorieId: Number(valeurs.categorieId) }));
      // Vide le formulaire
      setValeurs(VIDE);
      // Recharge
      apresAction();
    } catch (err) {
      // Affiche l'erreur
      setErreur(extraireErreur(err));
    }
  }

  // Masque ou affiche un lieu
  async function basculerVisibilite(lieu) {
    // Efface l'erreur précédente
    setErreur('');
    try {
      // Inverse la visibilité
      await modifierLieu(lieu.id, { estVisible: !lieu.estVisible });
      // Recharge
      apresAction();
    } catch (err) {
      // Affiche l'erreur
      setErreur(extraireErreur(err));
    }
  }

  // Change la formule commerciale d'un lieu (PREMIUM = grande carte)
  async function changerFormule(lieu, formule) {
    // Efface l'erreur précédente
    setErreur('');
    try {
      // Enregistre la nouvelle formule
      await modifierLieu(lieu.id, { formule });
      // Recharge
      apresAction();
    } catch (err) {
      // Affiche l'erreur
      setErreur(extraireErreur(err));
    }
  }

  // Supprime définitivement un lieu (après confirmation)
  async function supprimer(id) {
    // Efface l'erreur précédente
    setErreur('');
    try {
      // Supprime
      await supprimerLieu(id);
      // Ferme la confirmation
      setConfirmId(null);
      // Recharge
      apresAction();
    } catch (err) {
      // Affiche l'erreur
      setErreur(extraireErreur(err));
    }
  }

  // Rend l'onglet
  return (
    <section>
      <h2>Lieux</h2>
      {/* Formulaire d'ajout */}
      <form className="formulaire" onSubmit={ajouter} noValidate>
        <h3>Ajouter un lieu</h3>
        <Champ id="nom" label="Nom" valeur={valeurs.nom} onChange={modifier} erreur={erreurs.nom} />
        {/* Choix de la catégorie parmi celles de la base */}
        <Champ id="categorieId" label="Catégorie" as="select" valeur={valeurs.categorieId} onChange={modifier} erreur={erreurs.categorieId}>
          <option value="">Choisir…</option>
          {(categories.data || []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.nom}
            </option>
          ))}
        </Champ>
        <Champ id="quartier" label="Quartier (facultatif)" valeur={valeurs.quartier} onChange={modifier} />
        <Champ id="adresse" label="Adresse (facultatif)" valeur={valeurs.adresse} onChange={modifier} />
        <Champ id="telephone" label="Téléphone (facultatif)" valeur={valeurs.telephone} onChange={modifier} />
        <Champ id="description" label="Description (facultatif)" as="textarea" rows={3} valeur={valeurs.description} onChange={modifier} />
        <ChampImage id="photo" label="Photo du lieu (facultatif)" valeur={valeurs.photo} onChange={(adresse) => setValeurs((v) => ({ ...v, photo: adresse }))} erreur={erreurs.photo} />
        {/* Photos supplémentaires : elles s'affichent dans la galerie de la page de détail */}
        <ChampImages id="photos" label="Photos supplémentaires (facultatif)" valeurs={valeurs.photos} onChange={(adresses) => setValeurs((v) => ({ ...v, photos: adresses }))} />
        <button type="submit" className="bouton">
          Ajouter le lieu
        </button>
      </form>

      {/* États de la liste */}
      <MessageErreur message={liste.error || erreur} />
      {liste.loading && !liste.data && <Chargement />}
      {liste.data?.data.length === 0 && <Vide texte="Aucun lieu pour l'instant. Ajoutez le premier avec le formulaire ci-dessus." />}
      <ul className="liste">
        {(liste.data?.data || []).map((l) => (
          <li key={l.id} className="liste__element">
            {/* Nom, catégorie, quartier et visibilité */}
            <strong>{l.nom}</strong>
            <span className="fiche__meta">
              {l.categorie?.nom}
              {l.quartier ? ', ' + l.quartier : ''}
            </span>
            <span className={l.estVisible ? 'badge' : 'badge badge--refuse'}>{l.estVisible ? 'Visible' : 'Masqué'}</span>
            {/* Formule commerciale : PREMIUM donne une grande carte */}
            <label htmlFor={'formule-' + l.id} className="fiche__meta">
              Formule
            </label>
            <select id={'formule-' + l.id} className="selecteur" value={l.formule} onChange={(e) => changerFormule(l, e.target.value)}>
              <option value="GRATUIT">Gratuit</option>
              <option value="STANDARD">Standard</option>
              <option value="PREMIUM">Premium (grande carte)</option>
            </select>
            {/* Actions : masquer/afficher et supprimer en deux temps */}
            <div className="actions">
              <button type="button" className="bouton bouton--simple" onClick={() => basculerVisibilite(l)}>
                {l.estVisible ? 'Masquer' : 'Afficher'}
              </button>
              {confirmId === l.id ? (
                <>
                  <button type="button" className="bouton bouton--danger" onClick={() => supprimer(l.id)}>
                    Confirmer la suppression
                  </button>
                  <button type="button" className="bouton bouton--simple" onClick={() => setConfirmId(null)}>
                    Annuler
                  </button>
                </>
              ) : (
                <button type="button" className="bouton bouton--simple" onClick={() => setConfirmId(l.id)}>
                  Supprimer
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {/* Navigation entre les pages */}
      <Pagination meta={liste.data?.meta} onChange={setPage} />
    </section>
  );
}
