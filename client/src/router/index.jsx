// Importe les outils de routage de React Router
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
// Importe le hook d'authentification
import useAuth from '../hooks/useAuth';
// Importe les éléments communs à toutes les pages
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Chargement } from '../components/Etat';
// Importe toutes les pages
import Accueil from '../pages/Accueil';
import Lieux from '../pages/Lieux';
import LieuDetail from '../pages/LieuDetail';
import Evenements from '../pages/Evenements';
import EvenementDetail from '../pages/EvenementDetail';
import Connexion from '../pages/Connexion';
import Inscription from '../pages/Inscription';
import SoumettreEvenement from '../pages/SoumettreEvenement';
import MesSoumissions from '../pages/MesSoumissions';
import Contact from '../pages/Contact';
import Admin from '../pages/Admin';
import NotFound from '../pages/NotFound';

// Mise en page commune : en-tête, contenu de la page, pied de page
function Layout() {
  // Rend la structure
  return (
    <>
      {/* Lien pour passer directement au contenu (clavier et lecteurs d'écran) */}
      <a className="lien-evitement" href="#contenu">
        Aller au contenu
      </a>
      {/* En-tête */}
      <Header />
      {/* Zone où s'affiche la page courante */}
      <main id="contenu">
        <Outlet />
      </main>
      {/* Pied de page */}
      <Footer />
    </>
  );
}

// Protège un groupe de routes : connexion obligatoire, et rôle précis si demandé
function RouteProtegee({ role }) {
  // Utilisateur et état de chargement
  const { user, chargement } = useAuth();
  // Page actuellement demandée
  const location = useLocation();
  // Pendant la vérification du jeton, on attend
  if (chargement) {
    return (
      <div className="conteneur section">
        <Chargement />
      </div>
    );
  }
  // Pas connecté : renvoie vers la connexion en mémorisant la page demandée
  if (!user) return <Navigate to="/connexion" replace state={{ depuis: location.pathname }} />;
  // Connecté mais mauvais rôle : renvoie vers l'accueil
  if (role && user.role !== role) return <Navigate to="/" replace />;
  // Autorisé : affiche la page
  return <Outlet />;
}

// Définition de toutes les routes de l'application
export default function AppRouter() {
  // Rend le routeur
  return (
    <BrowserRouter>
      <Routes>
        {/* Toutes les pages partagent la mise en page */}
        <Route element={<Layout />}>
          {/* Pages publiques */}
          <Route path="/" element={<Accueil />} />
          <Route path="/lieux" element={<Lieux />} />
          <Route path="/lieux/:id" element={<LieuDetail />} />
          <Route path="/evenements" element={<Evenements />} />
          <Route path="/evenements/:id" element={<EvenementDetail />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/contact" element={<Contact />} />
          {/* Pages réservées aux utilisateurs connectés */}
          <Route element={<RouteProtegee />}>
            <Route path="/proposer-evenement" element={<SoumettreEvenement />} />
            <Route path="/mes-soumissions" element={<MesSoumissions />} />
          </Route>
          {/* Pages réservées aux administrateurs */}
          <Route element={<RouteProtegee role="ADMIN" />}>
            <Route path="/admin" element={<Admin />} />
          </Route>
          {/* Toute autre adresse */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
