// Noms courts des mois, utilisés sur le badge de date des cartes
const MOIS = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEP', 'OCT', 'NOV', 'DÉC'];
// Nombre de millisecondes dans une journée
const MS_PAR_JOUR = 24 * 60 * 60 * 1000;

// Formate une date ISO en texte lisible en français (ex : "samedi 3 janvier 2027 à 19:00")
export function formaterDate(valeur) {
  // Sans valeur, on renvoie un texte vide
  if (!valeur) return '';
  // Convertit le texte en objet Date et le formate selon les usages français
  return new Date(valeur).toLocaleString('fr-FR', {
    // Jour de la semaine en toutes lettres
    weekday: 'long',
    // Jour du mois en chiffres
    day: 'numeric',
    // Mois en toutes lettres
    month: 'long',
    // Année en chiffres
    year: 'numeric',
    // Heure en chiffres
    hour: '2-digit',
    // Minutes en chiffres
    minute: '2-digit',
  });
}

// Transforme la valeur d'un champ datetime-local en date ISO envoyée à l'API
export function versIso(valeurLocale) {
  // Convertit en Date (interprétée dans le fuseau de l'utilisateur) puis en ISO
  return new Date(valeurLocale).toISOString();
}

// Renvoie le jour et le mois abrégé d'une date, pour le badge des cartes
export function jourMois(valeur) {
  // Convertit en objet Date
  const date = new Date(valeur);
  // Renvoie le numéro du jour et le nom court du mois
  return { jour: date.getDate(), mois: MOIS[date.getMonth()] };
}

// Ramène une date à minuit, pour comparer des jours entiers
function debutDeJour(date) {
  // Copie la date pour ne pas modifier l'original
  const copie = new Date(date);
  // Remet l'heure à 00:00:00
  copie.setHours(0, 0, 0, 0);
  // Renvoie la copie
  return copie;
}

// Renvoie une étiquette comme "Demain", "J-2" ou "En cours" ; texte vide si rien à afficher
export function etiquetteDate(dateDebut, dateFin, maintenant = new Date()) {
  // Convertit les dates
  const debut = new Date(dateDebut);
  const fin = dateFin ? new Date(dateFin) : null;
  // L'événement a commencé et n'est pas terminé : il est en cours
  if (debut <= maintenant && fin && fin >= maintenant) return 'En cours';
  // Nombre de jours entiers entre aujourd'hui et le début
  const jours = Math.round((debutDeJour(debut) - debutDeJour(maintenant)) / MS_PAR_JOUR);
  // Même jour
  if (jours === 0) return "Aujourd'hui";
  // Lendemain
  if (jours === 1) return 'Demain';
  // Plus tard : "J-" suivi du nombre de jours
  if (jours > 1) return 'J-' + jours;
  // Passé : aucune étiquette
  return '';
}

// Construit un lien Google Maps de recherche à partir de plusieurs morceaux d'adresse
export function lienItineraire(parties) {
  // Assemble les morceaux non vides, séparés par des virgules
  const requete = parties.filter(Boolean).join(', ');
  // Renvoie l'adresse de recherche, avec les caractères spéciaux encodés
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(requete);
}

// Demande à Cloudinary une version allégée de l'image (format et qualité automatiques, largeur limitée)
export function optimiserImage(url, largeur) {
  // Sans adresse, ou pour une image qui n'est pas hébergée chez Cloudinary : on ne change rien
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) return url;
  // Insère les réglages de transformation dans l'adresse
  return url.replace('/image/upload/', '/image/upload/f_auto,q_auto,w_' + largeur + '/');
}
