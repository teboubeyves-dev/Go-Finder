// Importe StrictMode, qui détecte des problèmes pendant le développement
import { StrictMode } from 'react';
// Importe la fonction qui attache React à la page
import { createRoot } from 'react-dom/client';
// Importe Sentry pour React
import * as Sentry from '@sentry/react';
// Importe le fournisseur d'authentification
import { AuthProvider } from './context/AuthContext';
// Importe le routeur de l'application
import AppRouter from './router';
// Importe la feuille de style globale
import './styles.css';

// N'active Sentry que si une clé DSN est fournie
if (import.meta.env.VITE_SENTRY_DSN) {
  // Initialise Sentry
  Sentry.init({
    // Adresse du projet Sentry
    dsn: import.meta.env.VITE_SENTRY_DSN,
    // Nom de l'environnement (development ou production)
    environment: import.meta.env.MODE,
  });
}

// Attache l'application à l'élément #root de index.html
createRoot(document.getElementById('root')).render(
  // StrictMode active des contrôles supplémentaires en développement
  <StrictMode>
    {/* Sentry affiche ce message et signale l'erreur si un composant plante */}
    <Sentry.ErrorBoundary fallback={<p className="etat etat--erreur">Une erreur est survenue. Rechargez la page.</p>}>
      {/* Partage l'état de connexion avec toute l'application */}
      <AuthProvider>
        {/* Affiche les pages */}
        <AppRouter />
      </AuthProvider>
    </Sentry.ErrorBoundary>
  </StrictMode>,
);
