// Importe Link pour naviguer sans recharger la page
import { Link } from 'react-router-dom';

// Pied de page du site
export default function Footer() {
  // Rend le pied de page
  return (
    <footer className="pied">
      <div className="conteneur pied__interieur">
        {/* Présentation courte */}
        <p>Go Finder : les lieux et les événements de N'Djamena.</p>
        {/* Lien vers la page de contact */}
        <Link to="/contact">Nous écrire</Link>
      </div>
    </footer>
  );
}
