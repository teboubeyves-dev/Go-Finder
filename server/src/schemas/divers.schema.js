// Importe Zod
const { z } = require('zod');

// Avis sur un lieu
const avis = z.object({
  // Note entière de 1 à 5
  note: z.coerce.number().int().min(1, 'Note minimale : 1').max(5, 'Note maximale : 5'),
  // Commentaire facultatif
  commentaire: z.string().trim().max(1000).optional(),
});

// Inscription ou désabonnement newsletter
const newsletter = z.object({
  // Email nettoyé et en minuscules
  email: z.string().trim().toLowerCase().email('Email invalide').max(150),
});

// Message du formulaire de contact
const contact = z.object({
  // Nom de l'expéditeur
  nom: z.string().trim().min(2).max(150),
  // Email de l'expéditeur
  email: z.string().trim().toLowerCase().email('Email invalide').max(150),
  // Sujet facultatif
  sujet: z.string().trim().max(200).optional(),
  // Message : 10 caractères minimum
  message: z.string().trim().min(10, 'Message trop court').max(3000),
});

// Exporte les schémas
module.exports = { avis, newsletter, contact };
