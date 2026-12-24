// Importe la fonction qui crée la configuration Vite
import { defineConfig } from 'vite';
// Importe le plugin qui permet à Vite de comprendre React et JSX
import react from '@vitejs/plugin-react';

// Exporte la configuration
export default defineConfig({
  // Active le plugin React
  plugins: [react()],
  // Réglages du serveur de développement
  server: {
    // Rend le serveur accessible depuis Docker et le réseau local
    host: true,
    // Port du serveur de développement (celui autorisé par CORS dans l'API)
    port: 5173,
  },
  // Réglages de Vitest (tests)
  test: {
    // Les tests actuels ne touchent pas au navigateur : environnement Node
    environment: 'node',
  },
});
