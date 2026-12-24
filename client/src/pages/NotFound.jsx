// Importe le composant de lien
import { Link } from 'react-router-dom';

// Page affichée pour une adresse inconnue
export default function NotFound() {
  // Rend la page
  return (
    <div className="conteneur section">
      <h1>Page introuvable</h1>
      {/* Explique et propose une sortie */}
      <p>Cette adresse n'existe pas ou a été déplacée.</p>
      <Link to="/">Retour à l'accueil</Link>
    </div>
  );
}
