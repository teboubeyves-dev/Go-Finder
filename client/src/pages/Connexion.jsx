// Importe l'état local
import { useState } from 'react';
// Importe les outils de navigation
import { Link, Navigate, useLocation } from 'react-router-dom';
// Importe l'accès à l'authentification
import useAuth from '../hooks/useAuth';
// Importe l'extraction d'erreur, la validation et les composants
import { extraireErreur } from '../services/api';
import { validerConnexion } from '../utils/validators';
import Champ from '../components/Champ';
import { MessageErreur } from '../components/Etat';

// Page de connexion
export default function Connexion() {
  // Utilisateur actuel et fonction de connexion
  const { user, login } = useAuth();
  // Lit la page d'où vient l'utilisateur (transmise par une route protégée)
  const location = useLocation();
  // Destination après connexion : la page demandée, sinon l'accueil
  const destination = location.state?.depuis || '/';
  // Valeurs du formulaire
  const [valeurs, setValeurs] = useState({ email: '', motDePasse: '' });
  // Erreurs de validation par champ
  const [erreurs, setErreurs] = useState({});
  // Erreur renvoyée par le serveur
  const [erreurServeur, setErreurServeur] = useState('');
  // true pendant l'envoi
  const [envoi, setEnvoi] = useState(false);

  // Met à jour le champ modifié (name = id du champ)
  const modifier = (e) => setValeurs({ ...valeurs, [e.target.name]: e.target.value });

  // Envoie le formulaire
  async function soumettre(e) {
    // Empêche le rechargement de la page
    e.preventDefault();
    // Efface l'erreur serveur précédente
    setErreurServeur('');
    // Valide les champs
    const problemes = validerConnexion(valeurs);
    // Affiche les erreurs de validation
    setErreurs(problemes);
    // Stoppe s'il y a des erreurs
    if (Object.keys(problemes).length > 0) return;
    // Bloque le bouton
    setEnvoi(true);
    try {
      // Connecte l'utilisateur ; ensuite user change et la redirection se fait ci-dessous
      await login(valeurs.email.trim().toLowerCase(), valeurs.motDePasse);
    } catch (erreur) {
      // Affiche le message du serveur
      setErreurServeur(extraireErreur(erreur));
      // Débloque le bouton
      setEnvoi(false);
    }
  }

  // Déjà connecté : redirige vers la destination
  if (user) return <Navigate to={destination} replace />;

  // Rend la page
  return (
    <div className="conteneur section">
      {/* Formulaire ; noValidate laisse notre validation afficher ses propres messages */}
      <form className="formulaire" onSubmit={soumettre} noValidate>
        <h1>Se connecter</h1>
        {/* Email */}
        <Champ id="email" label="Email" type="email" valeur={valeurs.email} onChange={modifier} erreur={erreurs.email} autoComplete="email" />
        {/* Mot de passe */}
        <Champ id="motDePasse" label="Mot de passe" type="password" valeur={valeurs.motDePasse} onChange={modifier} erreur={erreurs.motDePasse} autoComplete="current-password" />
        {/* Erreur du serveur */}
        <MessageErreur message={erreurServeur} />
        {/* Bouton d'envoi */}
        <button type="submit" className="bouton" disabled={envoi}>
          {envoi ? 'Connexion…' : 'Se connecter'}
        </button>
        {/* Lien vers l'inscription */}
        <p>
          Pas encore de compte ? <Link to="/inscription">Créer un compte</Link>
        </p>
      </form>
    </div>
  );
}
