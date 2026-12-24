// Importe les règles de base recommandées par ESLint
const js = require('@eslint/js');
// Importe la liste des variables globales connues (node, jest)
const globals = require('globals');

// ESLint 9 lit un tableau de blocs de configuration
module.exports = [
  // Applique les règles recommandées
  js.configs.recommended,
  {
    // Ce bloc s'applique à tous les fichiers .js
    files: ['**/*.js'],
    languageOptions: {
      // Version de JavaScript acceptée
      ecmaVersion: 2022,
      // Les fichiers utilisent require / module.exports
      sourceType: 'commonjs',
      // Variables globales autorisées (process, describe, test...)
      globals: { ...globals.node, ...globals.jest },
    },
    rules: {
      // Signale les variables inutilisées, sauf celles qui commencent par _ et les restes de destructuration
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', ignoreRestSiblings: true }],
    },
  },
  // Dossiers ignorés par le lint
  { ignores: ['node_modules/**', 'prisma/migrations/**'] },
];
