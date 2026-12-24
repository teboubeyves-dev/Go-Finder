// Importe axios, la bibliothèque qui envoie les requêtes HTTP
import axios from 'axios';

// Crée une instance axios configurée pour notre API
const api = axios.create({
  // Adresse de base de l'API, lue dans la variable d'environnement Vite
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1',
});

// Avant chaque requête : ajoute automatiquement le jeton s'il existe
api.interceptors.request.use((config) => {
  // Lit le jeton mémorisé dans le navigateur
  const jeton = localStorage.getItem('token');
  // S'il existe, l'ajoute dans l'en-tête Authorization
  if (jeton) config.headers.Authorization = 'Bearer ' + jeton;
  // Renvoie la configuration modifiée
  return config;
});

// Après chaque réponse : surveille les jetons expirés
api.interceptors.response.use(
  // Réponse réussie : on la laisse passer telle quelle
  (reponse) => reponse,
  // Réponse en erreur
  (erreur) => {
    // Code HTTP de l'erreur
    const statut = erreur.response?.status;
    // Adresse appelée
    const url = erreur.config?.url || '';
    // Si le jeton est refusé (hors routes /auth/), il a expiré : on le supprime
    if (statut === 401 && localStorage.getItem('token') && !url.startsWith('/auth/')) {
      // Supprime le jeton périmé
      localStorage.removeItem('token');
      // Prévient l'application (AuthContext écoute cet événement)
      window.dispatchEvent(new Event('auth:expire'));
    }
    // Transmet l'erreur à l'appelant
    return Promise.reject(erreur);
  },
);

// Transforme une erreur axios en message lisible pour l'utilisateur
export function extraireErreur(erreur) {
  // Données renvoyées par l'API
  const donnees = erreur.response?.data;
  // Pas de réponse : problème réseau
  if (!donnees) return 'Impossible de joindre le serveur. Vérifiez votre connexion.';
  // Si l'API détaille les champs invalides, on les affiche tous
  if (Array.isArray(donnees.details) && donnees.details.length > 0) {
    return donnees.details.map((d) => d.champ + ' : ' + d.message).join(' ; ');
  }
  // Sinon on affiche le message de l'API, ou un message par défaut
  return donnees.message || 'Une erreur est survenue.';
}

// Exporte l'instance
export default api;
