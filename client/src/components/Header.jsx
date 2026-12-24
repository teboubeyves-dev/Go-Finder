// Importe l'état du menu mobile
import { useState } from 'react';
// Importe les composants de navigation
import { Link, NavLink, useNavigate } from 'react-router-dom';
// Importe l'accès à l'utilisateur connecté
import useAuth from '../hooks/useAuth';

// En-tête du site avec le menu de navigation
export default function Header() {
  // Récupère l'utilisateur et la fonction de déconnexion
  const { user, logout } = useAuth();
  // Mémorise si le menu mobile est ouvert
  const [ouvert, setOuvert] = useState(false);
  // Permet de changer de page par code
  const navigate = useNavigate();

  // Ferme le menu mobile
  const fermer = () => setOuvert(false);

  // Déconnecte, ferme le menu et retourne à l'accueil
  function deconnecter() {
    // Supprime le jeton et l'utilisateur
    logout();
    // Ferme le menu
    fermer();
    // Retourne à l'accueil
    navigate('/');
  }

  // Rend l'en-tête
  return (
    <header className="entete">
      <div className="entete__interieur conteneur">
        {/* Logo : lien vers l'accueil */}
        <Link to="/" className="logo" onClick={fermer}>
          Go Finder
        </Link>
        {/* Bouton qui ouvre ou ferme le menu sur téléphone */}
        <button type="button" className="entete__bouton" aria-expanded={ouvert} aria-controls="menu-principal" onClick={() => setOuvert(!ouvert)}>
          Menu
        </button>
        {/* Menu principal */}
        <nav id="menu-principal" className={ouvert ? 'menu menu--ouvert' : 'menu'}>
          {/* Liens publics */}
          <NavLink to="/lieux" onClick={fermer}>
            Lieux
          </NavLink>
          <NavLink to="/evenements" onClick={fermer}>
            Événements
          </NavLink>
          <NavLink to="/contact" onClick={fermer}>
            Contact
          </NavLink>
          {/* Liens réservés aux utilisateurs connectés */}
          {user && (
            <>
              <NavLink to="/proposer-evenement" onClick={fermer}>
                Proposer un événement
              </NavLink>
              <NavLink to="/mes-soumissions" onClick={fermer}>
                Mes soumissions
              </NavLink>
            </>
          )}
          {/* Lien réservé aux administrateurs */}
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" onClick={fermer}>
              Administration
            </NavLink>
          )}
          {/* Si connecté : prénom et déconnexion ; sinon : connexion et inscription */}
          {user ? (
            <button type="button" className="bouton bouton--simple" onClick={deconnecter}>
              Se déconnecter ({user.prenom})
            </button>
          ) : (
            <>
              <NavLink to="/connexion" onClick={fermer}>
                Se connecter
              </NavLink>
              <NavLink to="/inscription" className="bouton" onClick={fermer}>
                Créer un compte
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
