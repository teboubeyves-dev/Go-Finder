// Importe Zod
const { z } = require('zod');
// Importe la pagination commune
const { pagination } = require('./common.schema');

// Soumission d'un événement par un utilisateur
const creer = z
  .object({
    // Titre
    titre: z.string().trim().min(3).max(200),
    // Description
    description: z.string().trim().min(10).max(5000),
    // Date de début (texte converti en date)
    dateDebut: z.coerce.date(),
    // Date de fin facultative
    dateFin: z.coerce.date().optional(),
    // Nom du lieu facultatif
    lieuNom: z.string().trim().max(200).optional(),
    // Adresse facultative
    adresse: z.string().trim().max(255).optional(),
    // Quartier facultatif
    quartier: z.string().trim().max(100).optional(),
    // Photo facultative (URL)
    photo: z.string().trim().url('URL invalide').max(255).optional(),
    // Photos supplémentaires facultatives : 8 au maximum, chacune étant une URL
    photos: z.array(z.string().trim().url('URL invalide').max(255)).max(8, '8 photos supplémentaires au maximum').optional(),
    // Prix facultatif (texte libre)
    prix: z.string().trim().max(50).optional(),
    // Lien de billetterie facultatif
    lienBilletterie: z.string().trim().url('URL invalide').max(200).optional(),
  })
  // Règle : si une date de fin existe, elle ne peut pas précéder le début
  .refine((d) => !d.dateFin || d.dateFin >= d.dateDebut, {
    message: 'La date de fin doit suivre la date de début',
    path: ['dateFin'],
  });

// Décision de l'administrateur
const statut = z
  .object({
    // Seules deux décisions sont possibles
    statut: z.enum(['APPROUVE', 'REFUSE']),
    // Motif du refus
    motifRefus: z.string().trim().max(500).optional(),
  })
  // Règle : un refus exige un motif
  .refine((d) => d.statut !== 'REFUSE' || Boolean(d.motifRefus), {
    message: 'Un motif est obligatoire pour un refus',
    path: ['motifRefus'],
  });

// Mise à la une d'un événement par l'administrateur
const sponsor = z.object({
  // Vrai pour mettre à la une, faux pour retirer
  estSponsorise: z.boolean(),
});

// Filtres de la liste admin
const listeAdmin = pagination.extend({
  // Filtre facultatif par statut
  statut: z.enum(['EN_ATTENTE', 'APPROUVE', 'REFUSE']).optional(),
});

// Exporte les schémas
module.exports = { creer, statut, sponsor, listeAdmin };
