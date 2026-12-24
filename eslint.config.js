import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'dist-sync', 'release', 'android', 'node_modules', 'test-results', 'playwright-report', 'api/node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}', 'tests/**/*.ts'],
    plugins: { 'react-hooks': reactHooks },
    languageOptions: { globals: { ...globals.browser } },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },
  {
    files: ['scripts/**/*.mjs', 'server/**/*.mjs', 'api/**/*.mjs', 'tests/**/*.mjs', 'electron/**/*.cjs', '*.config.{js,ts}'],
    languageOptions: { globals: { ...globals.node } },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    // These drive a browser, so their page callbacks use browser globals.
    files: ['scripts/render-opening.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
);
