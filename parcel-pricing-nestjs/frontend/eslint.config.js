// This file sets the rules ESLint checks when you run npm run lint.
import js from '@eslint/js'
// Tell ESLint about names already available in the browser.
import globals from 'globals'
// Check that React hooks are used correctly.
import reactHooks from 'eslint-plugin-react-hooks'
// Check that React can update edited components during development.
import reactRefresh from 'eslint-plugin-react-refresh'
// Use ESLint's helpers to define rules and ignore generated files.
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // Skip the output folder because Vite generates its files.
  globalIgnores(['dist']),
  {
    // Apply these rules to JavaScript and JSX source files.
    files: ['**/*.{js,jsx}'],
    extends: [
      // Turn on the standard checks for JavaScript problems.
      js.configs.recommended,
      // Turn on checks for React hooks.
      reactHooks.configs.flat.recommended,
      // Use the React refresh rules for Vite.
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      // Allow browser names such as document without importing them.
      globals: globals.browser,
      // Allow ESLint to read JSX elements inside JavaScript.
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
])
