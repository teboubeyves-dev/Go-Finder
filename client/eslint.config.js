// Importe les règles recommandées d'ESLint
import js from '@eslint/js';
// Importe la liste des variables globales (navigateur, node)
import globals from 'globals';

// Exporte la configuration sous forme de tableau
export default [
  // Ignore les dossiers générés
  { ignores: ['dist/**', 'node_modules/**'] },
  // Applique les règles recommandées
  js.configs.recommended,
  {
    // S'applique aux fichiers JS et JSX
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      // Version de JavaScript acceptée
      ecmaVersion: 2022,
      // Les fichiers utilisent import / export
      sourceType: 'module',
      // Variables globales du navigateur
      globals: { ...globals.browser, ...globals.node },
      // Active la lecture du JSX
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // Signale les variables inutilisées, sauf les composants (majuscule) car ESLint ne voit pas leur usage dans le JSX
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' }],
    },
  },
];
