// Importe l'instance axios configurée
import api from './api';

// Liste publique des événements à venir (params : page, limite)
export async function listerEvenements(params) {
  // Envoie la pagination dans l'URL
  const { data } = await api.get('/evenements', { params });
  // Renvoie { data, meta }
  return data;
}

// Détail d'un événement approuvé
export async function obtenirEvenement(id) {
  // Appelle /evenements/:id
  const { data } = await api.get('/evenements/' + id);
  // Renvoie l'événement
  return data;
}

// Soumet un événement (utilisateur connecté)
export async function soumettreEvenement(donnees) {
  // Envoie les données du formulaire
  const { data } = await api.post('/evenements', donnees);
  // Renvoie l'événement créé (statut EN_ATTENTE)
  return data;
}

// Soumissions de l'utilisateur connecté
export async function mesSoumissions() {
  // Appelle la route dédiée
  const { data } = await api.get('/evenements/mes-soumissions');
  // Renvoie la liste
  return data;
}

// ADMIN : liste des événements (params : statut, page, limite)
export async function listerEvenementsAdmin(params) {
  // Appelle la route admin
  const { data } = await api.get('/admin/evenements', { params });
  // Renvoie { data, meta }
  return data;
}

// ADMIN : approuve ou refuse un événement
export async function changerStatut(id, donnees) {
  // Envoie { statut, motifRefus }
  const { data } = await api.patch('/admin/evenements/' + id + '/statut', donnees);
  // Renvoie l'événement mis à jour
  return data;
}

// ADMIN : met un événement à la une (grande carte) ou l'en retire
export async function changerSponsoring(id, estSponsorise) {
  // Envoie { estSponsorise }
  const { data } = await api.patch('/admin/evenements/' + id + '/sponsor', { estSponsorise });
  // Renvoie l'événement mis à jour
  return data;
}

// ADMIN : supprime définitivement un événement
export async function supprimerEvenement(id) {
  // Appelle DELETE (réponse sans contenu)
  await api.delete('/admin/evenements/' + id);
}

// Liste publique des événements passés (params : page, limite)
export async function listerEvenementsPasses(params) {
  // Envoie la pagination dans l'URL
  const { data } = await api.get('/evenements/passes', { params });
  // Renvoie { data, meta }
  return data;
}
