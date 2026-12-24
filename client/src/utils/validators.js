// Vérifie qu'un texte ressemble à un email
export const emailValide = (valeur) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeur.trim());

// Vérifie qu'un texte est une adresse web http(s)
export const urlValide = (valeur) => /^https?:\/\/\S+$/i.test(valeur.trim());

// Valide le formulaire d'inscription ; renvoie un objet { champ: message }
export function validerInscription({ nom, prenom, email, motDePasse }) {
  // Objet qui collecte les erreurs
  const erreurs = {};
  // Nom trop court
  if (nom.trim().length < 2) erreurs.nom = 'Le nom doit contenir au moins 2 caractères.';
  // Prénom trop court
  if (prenom.trim().length < 2) erreurs.prenom = 'Le prénom doit contenir au moins 2 caractères.';
  // Email invalide
  if (!emailValide(email)) erreurs.email = 'Saisissez une adresse email valide.';
  // Mot de passe trop court
  if (motDePasse.length < 8) erreurs.motDePasse = 'Le mot de passe doit contenir au moins 8 caractères.';
  // Renvoie les erreurs (objet vide = tout est valide)
  return erreurs;
}

// Valide le formulaire de connexion
export function validerConnexion({ email, motDePasse }) {
  // Objet qui collecte les erreurs
  const erreurs = {};
  // Email invalide
  if (!emailValide(email)) erreurs.email = 'Saisissez une adresse email valide.';
  // Mot de passe vide
  if (!motDePasse) erreurs.motDePasse = 'Saisissez votre mot de passe.';
  // Renvoie les erreurs
  return erreurs;
}

// Valide le formulaire de soumission d'événement
export function validerEvenement(f) {
  // Objet qui collecte les erreurs
  const erreurs = {};
  // Titre trop court
  if (f.titre.trim().length < 3) erreurs.titre = 'Le titre doit contenir au moins 3 caractères.';
  // Description trop courte
  if (f.description.trim().length < 10) erreurs.description = 'Décrivez l\'événement en au moins 10 caractères.';
  // Date de début absente
  if (!f.dateDebut) erreurs.dateDebut = 'Indiquez la date et l\'heure de début.';
  // Date de fin antérieure au début
  if (f.dateFin && f.dateDebut && new Date(f.dateFin) < new Date(f.dateDebut)) {
    erreurs.dateFin = 'La fin doit être après le début.';
  }
  // Photo renseignée mais pas une adresse web
  if (f.photo && !urlValide(f.photo)) erreurs.photo = 'Saisissez une adresse web complète (https://...).';
  // Lien de billetterie renseigné mais pas une adresse web
  if (f.lienBilletterie && !urlValide(f.lienBilletterie)) {
    erreurs.lienBilletterie = 'Saisissez une adresse web complète (https://...).';
  }
  // Renvoie les erreurs
  return erreurs;
}

// Valide le formulaire de contact
export function validerContact({ nom, email, message }) {
  // Objet qui collecte les erreurs
  const erreurs = {};
  // Nom trop court
  if (nom.trim().length < 2) erreurs.nom = 'Indiquez votre nom.';
  // Email invalide
  if (!emailValide(email)) erreurs.email = 'Saisissez une adresse email valide.';
  // Message trop court
  if (message.trim().length < 10) erreurs.message = 'Votre message doit contenir au moins 10 caractères.';
  // Renvoie les erreurs
  return erreurs;
}

// Supprime les champs vides d'un objet (l'API refuse les chaînes vides pour les champs facultatifs)
export function sansVides(objet) {
  // Transforme l'objet en liste de paires, filtre, puis reconstruit l'objet
  return Object.fromEntries(Object.entries(objet).filter(([, valeur]) => valeur !== '' && valeur != null));
}
