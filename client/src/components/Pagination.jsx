// Boutons Précédent / Suivant sous une liste paginée
export default function Pagination({ meta, onChange }) {
  // Pas de pagination s'il n'y a qu'une page
  if (!meta || meta.pages <= 1) return null;
  // Rend la navigation
  return (
    <nav className="pagination" aria-label="Pagination">
      {/* Page précédente, désactivée sur la première page */}
      <button type="button" className="bouton bouton--simple" disabled={meta.page <= 1} onClick={() => onChange(meta.page - 1)}>
        Précédent
      </button>
      {/* Position actuelle */}
      <span>
        Page {meta.page} sur {meta.pages}
      </span>
      {/* Page suivante, désactivée sur la dernière page */}
      <button type="button" className="bouton bouton--simple" disabled={meta.page >= meta.pages} onClick={() => onChange(meta.page + 1)}>
        Suivant
      </button>
    </nav>
  );
}
