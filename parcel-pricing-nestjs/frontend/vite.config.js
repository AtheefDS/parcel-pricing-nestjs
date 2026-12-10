// This file tells Vite how to prepare and run the React frontend.
import react from '@vitejs/plugin-react'
// Use Vite's config helper to describe the frontend build.
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Enable the React plugin so the dev server and production build can read JSX.
  plugins: [react()],
})
