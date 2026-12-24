// Importe l'état local
import { useState } from 'react';
// Importe les outils de navigation
import { Link, Navigate } from 'react-router-dom';
// Importe l'accès à l'authentification
import useAuth from '../hooks/useAuth';
// Importe l'extraction d'erreur, la validation et les composants
import { extraireErreur } from '../services/api';
import { validerInscription } from '../utils/validators';
import Champ from '../components/Champ';
import { MessageErreur } from '../components/Etat';

// Page d'inscription
export default function Inscription() {
  // Utilisateur actuel et fonction d'inscription
  const { user, register } = useAuth();
  // Valeurs du formulaire
  const [valeurs, setValeurs] = useState({ nom: '', prenom: '', email: '', motDePasse: '' });
  // Erreurs de validation par champ
  const [erreurs, setErreurs] = useState({});
  // Erreur renvoyée par le serveur
  const [erreurServeur, setErreurServeur] = useState('');
  // true pendant l'envoi
  const [envoi, setEnvoi] = useState(false);

  // Met à jour le champ modifié
  const modifier = (e) => setValeurs({ ...valeurs, [e.target.name]: e.target.value });

  // Envoie le formulaire
  async function soumettre(e) {
    // Empêche le rechargement de la page
    e.preventDefault();
    // Efface l'erreur serveur précédente
    setErreurServeur('');
    // Valide les champs
    const problemes = validerInscription(valeurs);
    // Affiche les erreurs
    setErreurs(problemes);
    // Stoppe s'il y a des erreurs
    if (Object.keys(problemes).length > 0) return;
    // Bloque le bouton
    setEnvoi(true);
    try {
      // Inscrit puis connecte ; la redirection se fait ci-dessous
      await register({
        nom: valeurs.nom.trim(),
        prenom: valeurs.prenom.trim(),
        email: valeurs.email.trim().toLowerCase(),
        motDePasse: valeurs.motDePasse,
      });
    } catch (erreur) {
      // Affiche le message du serveur (ex : email déjà utilisé)
      setErreurServeur(extraireErreur(erreur));
      // Débloque le bouton
      setEnvoi(false);
    }
  }

  // Déjà connecté : retour à l'accueil
  if (user) return <Navigate to="/" replace />;

  // Rend la page
  return (
    <div className="conteneur section">
      <form className="formulaire" onSubmit={soumettre} noValidate>
        <h1>Créer un compte</h1>
        {/* Nom */}
        <Champ id="nom" label="Nom" valeur={valeurs.nom} onChange={modifier} erreur={erreurs.nom} autoComplete="family-name" />
        {/* Prénom */}
        <Champ id="prenom" label="Prénom" valeur={valeurs.prenom} onChange={modifier} erreur={erreurs.prenom} autoComplete="given-name" />
        {/* Email */}
        <Champ id="email" label="Email" type="email" valeur={valeurs.email} onChange={modifier} erreur={erreurs.email} autoComplete="email" />
        {/* Mot de passe */}
        <Champ id="motDePasse" label="Mot de passe (8 caractères minimum)" type="password" valeur={valeurs.motDePasse} onChange={modifier} erreur={erreurs.motDePasse} autoComplete="new-password" />
        {/* Erreur du serveur */}
        <MessageErreur message={erreurServeur} />
        {/* Bouton d'envoi */}
        <button type="submit" className="bouton" disabled={envoi}>
          {envoi ? 'Création…' : 'Créer mon compte'}
        </button>
        {/* Lien vers la connexion */}
        <p>
          Déjà inscrit ? <Link to="/connexion">Se connecter</Link>
        </p>
      </form>
    </div>
  );
}
