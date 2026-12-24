// Importe l'instance axios configurée
import api from './api';

// Inscrit un email à la newsletter
export async function abonner(email) {
  // Envoie l'email
  const { data } = await api.post('/newsletter', { email });
  // Renvoie le message de confirmation
  return data;
}

// Envoie un message de contact
export async function envoyerMessage(donnees) {
  // Envoie nom, email, sujet, message
  const { data } = await api.post('/contact', donnees);
  // Renvoie le message de confirmation
  return data;
}

// ADMIN : compteurs du tableau de bord
export async function statsAdmin() {
  // Appelle /admin/stats
  const { data } = await api.get('/admin/stats');
  // Renvoie les compteurs
  return data;
}

// ADMIN : liste des messages de contact
export async function listerMessages(params) {
  // Appelle /admin/messages
  const { data } = await api.get('/admin/messages', { params });
  // Renvoie { data, meta }
  return data;
}

// ADMIN : marque un message comme lu
export async function marquerLu(id) {
  // Appelle PATCH /admin/messages/:id/lu
  const { data } = await api.patch('/admin/messages/' + id + '/lu');
  // Renvoie le message mis à jour
  return data;
}
