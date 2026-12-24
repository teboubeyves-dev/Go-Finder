// Importe l'instance axios configurée
import api from './api';

// Liste publique des lieux (params : q, categorieId, quartier, page, limite)
export async function listerLieux(params) {
  // Envoie les filtres dans l'URL
  const { data } = await api.get('/lieux', { params });
  // Renvoie { data, meta }
  return data;
}

// Détail d'un lieu
export async function obtenirLieu(id) {
  // Appelle /lieux/:id
  const { data } = await api.get('/lieux/' + id);
  // Renvoie le lieu
  return data;
}

// Ajoute un avis sur un lieu
export async function ajouterAvis(id, donnees) {
  // Envoie la note et le commentaire
  const { data } = await api.post('/lieux/' + id + '/avis', donnees);
  // Renvoie l'avis créé
  return data;
}

// Liste des catégories
export async function listerCategories() {
  // Appelle /categories
  const { data } = await api.get('/categories');
  // Renvoie le tableau de catégories
  return data;
}

// ADMIN : liste des lieux, masqués inclus
export async function listerLieuxAdmin(params) {
  // Appelle la route admin
  const { data } = await api.get('/admin/lieux', { params });
  // Renvoie { data, meta }
  return data;
}

// ADMIN : crée un lieu
export async function creerLieu(donnees) {
  // Envoie les données du lieu
  const { data } = await api.post('/lieux', donnees);
  // Renvoie le lieu créé
  return data;
}

// ADMIN : modifie un lieu
export async function modifierLieu(id, donnees) {
  // Envoie les champs à modifier
  const { data } = await api.put('/lieux/' + id, donnees);
  // Renvoie le lieu modifié
  return data;
}

// ADMIN : supprime un lieu
export async function supprimerLieu(id) {
  // Appelle DELETE (réponse sans contenu)
  await api.delete('/lieux/' + id);
}
