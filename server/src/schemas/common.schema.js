// Importe Zod, la bibliothèque de validation
const { z } = require('zod');

// Schéma d'un identifiant passé dans l'URL (/lieux/:id)
const id = z.object({
  // Convertit le texte en nombre entier strictement positif
  id: z.coerce.number().int().positive('Identifiant invalide'),
});

// Schéma de pagination commun aux listes
const pagination = z.object({
  // Numéro de page : 1 par défaut
  page: z.coerce.number().int().min(1).default(1),
  // Nombre d'éléments par page : 12 par défaut, 50 maximum
  limite: z.coerce.number().int().min(1).max(50).default(12),
});

// Adresse web limitée à http:// ou https:// : refuse javascript:, data: et les autres types d'adresses dangereux
const urlHttp = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .url('URL invalide')
    .refine((valeur) => /^https?:\/\//i.test(valeur), { message: "L'adresse doit commencer par http:// ou https://" });

// Exporte les schémas
module.exports = { id, pagination, urlHttp };
