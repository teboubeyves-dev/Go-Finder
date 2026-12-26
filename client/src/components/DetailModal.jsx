// Importe les outils React : effet et référence
import { useEffect, useRef } from 'react';
// Importe les deux contenus détaillés
import LieuContenu from './LieuContenu';
import EvenementContenu from './EvenementContenu';

// Fenêtre de détail affichée au premier plan, au-dessus de la page
export default function DetailModal({ type, id, onClose }) {
  // Référence vers la boîte, pour lui donner le focus à l'ouverture
  const boiteRef = useRef(null);
  // Référence qui garde toujours la dernière fonction de fermeture
  const fermerRef = useRef(onClose);
  // Met à jour la référence à chaque affichage
  fermerRef.current = onClose;

  // À l'ouverture : écoute la touche Échap, bloque le défilement de la page, donne le focus
  useEffect(() => {
    // Élément qui avait le focus avant l'ouverture, pour le lui rendre à la fermeture
    const precedent = document.activeElement;
    // Ferme la fenêtre quand on appuie sur Échap
    const surTouche = (e) => {
      if (e.key === 'Escape') fermerRef.current();
    };
    // Branche l'écoute
    document.addEventListener('keydown', surTouche);
    // Empêche la page derrière de défiler
    document.body.style.overflow = 'hidden';
    // Place le focus dans la fenêtre
    boiteRef.current?.focus();
    // Nettoyage à la fermeture
    return () => {
      // Retire l'écoute
      document.removeEventListener('keydown', surTouche);
      // Rétablit le défilement
      document.body.style.overflow = '';
      // Rend le focus à l'élément précédent
      precedent?.focus?.();
    };
  }, []);

  // Rend la fenêtre ; un clic sur le fond sombre la ferme
  return (
    <div
      className="modale"
      onMouseDown={(e) => {
        // Ferme seulement si le clic est sur le fond, pas dans la boîte
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Boîte : rôle "dialog" pour les lecteurs d'écran */}
      <div className="modale__boite" role="dialog" aria-modal="true" aria-label="Détails" tabIndex={-1} ref={boiteRef}>
        {/* Bouton de fermeture */}
        <button type="button" className="modale__fermer" onClick={onClose} aria-label="Fermer">
          ×
        </button>
        {/* Contenu selon le type d'élément ouvert */}
        {type === 'lieu' ? <LieuContenu id={id} dansModale /> : <EvenementContenu id={id} dansModale />}
      </div>
    </div>
  );
}
