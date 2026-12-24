// Affiche une note sur 5 avec des étoiles
export default function Etoiles({ note, nombre }) {
  // Arrondit la note à l'entier le plus proche
  const pleines = Math.round(note || 0);
  // Texte lu par les lecteurs d'écran
  const description = nombre === 0 ? 'Pas encore noté' : 'Note : ' + note + ' sur 5';
  // Rend les étoiles
  return (
    <span className="etoiles" aria-label={description}>
      {/* Étoiles pleines puis vides (décoratives : le texte aria-label fait foi) */}
      <span aria-hidden="true">{'★'.repeat(pleines) + '☆'.repeat(5 - pleines)}</span>
      {/* Nombre d'avis, affiché seulement s'il est connu et non nul */}
      {nombre > 0 && <span className="etoiles__nombre"> ({nombre})</span>}
    </span>
  );
}
