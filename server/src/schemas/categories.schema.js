// Importe Zod
const { z } = require('zod');

// Champs d'une catégorie
const base = z.object({
  // Nom de la catégorie
  nom: z.string().trim().min(2).max(100),
  // Icône facultative
  icone: z.string().trim().max(50).optional(),
});

// Création
const creer = base;
// Modification : champs facultatifs mais au moins un
const modifier = base
  .partial()
  .refine((donnees) => Object.keys(donnees).length > 0, { message: 'Aucune donnée à modifier' });

// Exporte les schémas
module.exports = { creer, modifier };
