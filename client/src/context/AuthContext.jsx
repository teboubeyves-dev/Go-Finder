// Importe les outils React : contexte, états, effets
import { createContext, useEffect, useState } from 'react';
// Importe les appels API d'authentification
import * as authService from '../services/auth.service';

// Crée le contexte : il sera partagé par toute l'application
export const AuthContext = createContext(null);

// Composant qui fournit l'état de connexion à tous ses enfants
export function AuthProvider({ children }) {
  // Utilisateur connecté (null = personne)
  const [user, setUser] = useState(null);
  // true tant qu'on vérifie un jeton existant au démarrage
  const [chargement, setChargement] = useState(Boolean(localStorage.getItem('token')));

  // Au démarrage : si un jeton existe, récupère le profil
  useEffect(() => {
    // Pas de jeton : rien à faire
    if (!localStorage.getItem('token')) return;
    // Demande le profil à l'API
    authService
      .moi()
      // Profil reçu : on le mémorise
      .then(setUser)
      // Jeton refusé : on le supprime
      .catch(() => localStorage.removeItem('token'))
      // Dans tous les cas : fin du chargement
      .finally(() => setChargement(false));
  }, []);

  // Écoute l'événement émis quand le jeton expire en cours de session
  useEffect(() => {
    // Fonction appelée à l'expiration : déconnecte l'utilisateur
    const surExpiration = () => setUser(null);
    // Abonne la fonction à l'événement
    window.addEventListener('auth:expire', surExpiration);
    // Nettoyage : se désabonne quand le composant disparaît
    return () => window.removeEventListener('auth:expire', surExpiration);
  }, []);

  // Connecte l'utilisateur
  async function login(email, motDePasse) {
    // Appelle l'API
    const { utilisateur, jeton } = await authService.connexion({ email, motDePasse });
    // Mémorise le jeton dans le navigateur
    localStorage.setItem('token', jeton);
    // Mémorise l'utilisateur dans l'état
    setUser(utilisateur);
    // Renvoie l'utilisateur à l'appelant
    return utilisateur;
  }

  // Inscrit puis connecte l'utilisateur
  async function register(donnees) {
    // Appelle l'API
    const { utilisateur, jeton } = await authService.inscription(donnees);
    // Mémorise le jeton
    localStorage.setItem('token', jeton);
    // Mémorise l'utilisateur
    setUser(utilisateur);
    // Renvoie l'utilisateur
    return utilisateur;
  }

  // Déconnecte l'utilisateur : supprime simplement le jeton côté navigateur
  function logout() {
    // Supprime le jeton
    localStorage.removeItem('token');
    // Vide l'utilisateur
    setUser(null);
  }

  // Fournit les valeurs à toute l'application
  return <AuthContext.Provider value={{ user, chargement, login, register, logout }}>{children}</AuthContext.Provider>;
}
