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
