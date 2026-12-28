// Importe l'état local
import { useState } from 'react';
// Importe les liens
import { Link } from 'react-router-dom';
// Importe les hooks personnalisés
import useFetch from '../hooks/useFetch';
import useAuth from '../hooks/useAuth';
// Importe les appels API et l'extraction d'erreur
import { ajouterAvis, obtenirLieu } from '../services/lieux.service';
import { extraireErreur } from '../services/api';
// Importe les utilitaires et composants
import { lienItineraire } from '../utils/format';
import { rassemblerImages } from '../utils/images';
import { sansVides } from '../utils/validators';
import Champ from './Champ';
import Etoiles from './Etoiles';
import Galerie from './Galerie';
import { Chargement, MessageErreur } from './Etat';

// Contenu détaillé d'un lieu : description, adresse, contacts, photo et avis (cahier des charges F-04)
export default function LieuContenu({ id, dansModale = false }) {
  // Utilisateur connecté (null si visiteur)
  const { user } = useAuth();
  // Charge le lieu ; recharger() sert après l'ajout d'un avis
  const { data: lieu, loading, error, recharger } = useFetch(() => obtenirLieu(id), [id]);
  // Valeurs du formulaire d'avis
  const [note, setNote] = useState('5');
  const [commentaire, setCommentaire] = useState('');
  // Erreur et état d'envoi du formulaire d'avis
  const [erreurAvis, setErreurAvis] = useState('');
  const [envoi, setEnvoi] = useState(false);

  // Envoie l'avis
  async function envoyerAvis(e) {
    // Empêche le rechargement de la page
    e.preventDefault();
    // Efface l'erreur précédente
    setErreurAvis('');
    // Bloque le bouton pendant l'envoi
    setEnvoi(true);
    try {
      // Envoie la note (en nombre) et le commentaire s'il existe
      await ajouterAvis(id, sansVides({ note: Number(note), commentaire: commentaire.trim() }));
      // Vide le commentaire
      setCommentaire('');
      // Recharge le lieu pour afficher l'avis et la nouvelle moyenne
      recharger();
    } catch (erreur) {
      // Affiche le message de l'API (ex : avis déjà déposé)
      setErreurAvis(extraireErreur(erreur));
    } finally {
      // Débloque le bouton
      setEnvoi(false);
    }
  }

  // Premier chargement
  if (loading && !lieu) return <div className="contenu__corps"><Chargement /></div>;
  // Erreur ou lieu absent
  if (error || !lieu) return <div className="contenu__corps"><MessageErreur message={error || 'Lieu introuvable.'} /></div>;

  // Le titre est un h2 dans la fenêtre, un h1 sur une page dédiée
  const Titre = dansModale ? 'h2' : 'h1';
  // Lien d'itinéraire construit avec les informations connues
  const itineraire = lienItineraire([lieu.nom, lieu.adresse, lieu.quartier, "N'Djamena"]);

  // Rend le contenu : visuel à gauche, informations à droite sur grand écran
  return (
    <div className="contenu">
      {/* Colonne visuelle : galerie de photos, ou initiale s'il n'y en a pas */}
      <div className="contenu__visuel">
        <Galerie images={rassemblerImages(lieu.photo, lieu.photos)} alt={'Photo de ' + lieu.nom} initiale={lieu.nom.charAt(0).toUpperCase()} />
      </div>
      {/* Colonne des informations */}
      <div className="contenu__corps">
        {/* Catégorie et badge de mise en avant */}
        <p>
          <span className="badge">{lieu.categorie?.nom}</span>
          {lieu.formule !== 'GRATUIT' && <span className="badge badge--jaune">Recommandé</span>}
        </p>
        {/* Nom du lieu */}
        <Titre>{lieu.nom}</Titre>
        {/* Note moyenne */}
        <Etoiles note={lieu.noteMoyenne} nombre={lieu.nbAvis} />
        {/* Description */}
        {lieu.description && <p>{lieu.description}</p>}
        {/* Coordonnées : seuls les champs renseignés sont affichés */}
        <dl className="infos">
          {lieu.adresse && (
            <>
              <dt>Adresse</dt>
              <dd>{lieu.adresse}</dd>
            </>
          )}
          {lieu.quartier && (
            <>
              <dt>Quartier</dt>
              <dd>{lieu.quartier}</dd>
            </>
          )}
          {lieu.telephone && (
            <>
              <dt>Téléphone</dt>
              <dd>
                <a href={'tel:' + lieu.telephone.replace(/\s/g, '')}>{lieu.telephone}</a>
              </dd>
            </>
          )}
          {lieu.siteWeb && (
            <>
              <dt>Site web</dt>
              <dd>
                <a href={lieu.siteWeb} target="_blank" rel="noopener noreferrer">
                  {lieu.siteWeb}
                </a>
              </dd>
            </>
          )}
        </dl>
        {/* Boutons d'action */}
        <div className="actions">
          {/* Ouvre Google Maps sur ce lieu */}
          <a className="bouton" href={itineraire} target="_blank" rel="noopener noreferrer">
            Itinéraire
          </a>
          {/* Dans la fenêtre : lien vers la page dédiée, partageable */}
          {dansModale && (
            <Link className="bouton bouton--simple" to={'/lieux/' + id}>
              Ouvrir la page
            </Link>
          )}
        </div>

        {/* Section des avis */}
        <h3 className="contenu__sous-titre">Avis</h3>
        {lieu.avis.length === 0 && <p className="etat">Aucun avis pour l'instant. Soyez le premier à donner le vôtre.</p>}
        <ul className="avis">
          {lieu.avis.map((a) => (
            <li key={a.id}>
              {/* Auteur et note */}
              <strong>
                {a.utilisateur.prenom} {a.utilisateur.nom}
              </strong>{' '}
              <Etoiles note={a.note} />
              {/* Commentaire s'il existe */}
              {a.commentaire && <p>{a.commentaire}</p>}
            </li>
          ))}
        </ul>

        {/* Formulaire d'avis pour les utilisateurs connectés, invitation à se connecter sinon */}
        {user ? (
          <form onSubmit={envoyerAvis} className="formulaire" noValidate>
            <h3>Donner votre avis</h3>
            {/* Choix de la note */}
            <Champ id="note" label="Note" as="select" valeur={note} onChange={(e) => setNote(e.target.value)}>
              <option value="5">5 sur 5</option>
              <option value="4">4 sur 5</option>
              <option value="3">3 sur 5</option>
              <option value="2">2 sur 5</option>
              <option value="1">1 sur 5</option>
            </Champ>
            {/* Commentaire facultatif */}
            <Champ id="commentaire" label="Commentaire (facultatif)" as="textarea" rows={3} valeur={commentaire} onChange={(e) => setCommentaire(e.target.value)} />
            {/* Erreur renvoyée par l'API */}
            <MessageErreur message={erreurAvis} />
            {/* Bouton d'envoi */}
            <button type="submit" className="bouton" disabled={envoi}>
              {envoi ? 'Envoi…' : 'Publier mon avis'}
            </button>
          </form>
        ) : (
          <p>
            <Link to="/connexion" state={{ depuis: '/lieux/' + id }}>
              Connectez-vous
            </Link>{' '}
            pour donner votre avis.
          </p>
        )}
      </div>
    </div>
  );
}
