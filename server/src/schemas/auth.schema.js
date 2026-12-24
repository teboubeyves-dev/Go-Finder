// Importe Zod
const { z } = require('zod');

// Schéma du corps de la requête d'inscription
const inscription = z.object({
  // Nom : 2 à 100 caractères, espaces inutiles retirés
  nom: z.string().trim().min(2, 'Nom trop court').max(100),
  // Prénom : 2 à 100 caractères
  prenom: z.string().trim().min(2, 'Prénom trop court').max(100),
  // Email : nettoyé, mis en minuscules puis contrôlé
  email: z.string().trim().toLowerCase().email('Email invalide').max(150),
  // Mot de passe : 8 caractères minimum, 72 maximum (limite de bcrypt)
  motDePasse: z.string().min(8, 'Au moins 8 caractères').max(72, 'Trop long'),
});

// Schéma du corps de la requête de connexion
const connexion = z.object({
  // Email nettoyé et en minuscules
  email: z.string().trim().toLowerCase().email('Email invalide'),
  // Mot de passe obligatoire
  motDePasse: z.string().min(1, 'Mot de passe requis'),
});

// Exporte les schémas
module.exports = { inscription, connexion };
