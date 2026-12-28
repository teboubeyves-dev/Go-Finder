// Importe Zod
const { z } = require('zod');
// Importe le schéma de pagination commun
const { pagination } = require('./common.schema');

// Champs d'un lieu (utilisés pour la création)
const base = z.object({
  // Nom du lieu
  nom: z.string().trim().min(2).max(150),
  // Description facultative
  description: z.string().trim().max(2000).optional(),
  // Adresse facultative
  adresse: z.string().trim().max(255).optional(),
  // Quartier facultatif
  quartier: z.string().trim().max(100).optional(),
  // Téléphone facultatif
  telephone: z.string().trim().max(30).optional(),
  // Site web facultatif (doit être une URL)
  siteWeb: z.string().trim().url('URL invalide').max(200).optional(),
  // Photo facultative (URL)
  photo: z.string().trim().url('URL invalide').max(255).optional(),
  // Photos supplémentaires facultatives : 8 au maximum, chacune étant une URL
  photos: z.array(z.string().trim().url('URL invalide').max(255)).max(8, '8 photos supplémentaires au maximum').optional(),
  // Identifiant de la catégorie
  categorieId: z.coerce.number().int().positive(),
  // Formule commerciale facultative
  formule: z.enum(['GRATUIT', 'STANDARD', 'PREMIUM']).optional(),
  // Visibilité facultative
  estVisible: z.boolean().optional(),
});

// Création : tous les champs de base
const creer = base;

// Modification : tous les champs deviennent facultatifs, mais il en faut au moins un
const modifier = base
  .partial()
  .refine((donnees) => Object.keys(donnees).length > 0, { message: 'Aucune donnée à modifier' });

// Filtres de la liste publique, avec pagination
const liste = pagination.extend({
  // Filtre par catégorie
  categorieId: z.coerce.number().int().positive().optional(),
  // Filtre par quartier
  quartier: z.string().trim().max(100).optional(),
  // Recherche par mot-clé
  q: z.string().trim().max(100).optional(),
});

// Exporte les schémas
module.exports = { creer, modifier, liste };
