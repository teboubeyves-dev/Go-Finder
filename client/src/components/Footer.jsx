// Importe Link pour naviguer sans recharger la page
import { Link } from 'react-router-dom';
// Importe les informations du site
import { SITE } from '../config/site';

// Pied de page : description, liens utiles, contacts
export default function Footer() {
  // Rend le pied de page
  return (
    <footer className="pied">
      <div className="conteneur">
        {/* Trois colonnes : présentation, liens, contacts */}
        <div className="pied__grille">
          {/* Présentation */}
          <section>
            <h2>{SITE.nom}</h2>
            <p>{SITE.description}</p>
          </section>
          {/* Liens utiles */}
          <nav aria-label="Liens utiles">
            <h2>Liens utiles</h2>
            <ul>
              <li><Link to="/">Accueil</Link></li>
              <li><Link to="/lieux">Les lieux</Link></li>
              <li><Link to="/evenements">Les événements</Link></li>
              <li><Link to="/proposer-evenement">Proposer un événement</Link></li>
              <li><Link to="/contact">Contact et newsletter</Link></li>
            </ul>
          </nav>
          {/* Contacts */}
          <section>
            <h2>Contact</h2>
            <ul>
              <li><a href={'mailto:' + SITE.email}>{SITE.email}</a></li>
              <li><a href={'tel:' + SITE.telephone.replace(/\s/g, '')}>{SITE.telephone}</a></li>
              <li>{SITE.ville}</li>
            </ul>
          </section>
        </div>
        {/* Ligne de bas de page avec l'année en cours */}
        <p className="pied__bas">
          © {new Date().getFullYear()} {SITE.nom}. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}
