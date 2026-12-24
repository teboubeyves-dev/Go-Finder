// Importe l'instance axios configurée
import api from './api';

// Inscrit un utilisateur ; renvoie { utilisateur, jeton }
export async function inscription(donnees) {
  // Envoie les données en POST
  const { data } = await api.post('/auth/inscription', donnees);
  // Renvoie le corps de la réponse
  return data;
}

// Connecte un utilisateur ; renvoie { utilisateur, jeton }
export async function connexion(donnees) {
  // Envoie email et mot de passe
  const { data } = await api.post('/auth/connexion', donnees);
  // Renvoie le corps de la réponse
  return data;
}

// Récupère le profil de l'utilisateur connecté
export async function moi() {
  // Appelle la route protégée
  const { data } = await api.get('/auth/moi');
  // Renvoie le profil
  return data;
}
