import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// base './' so the built site works from any path on a static host (Render, GitHub Pages).
export default defineConfig({ plugins: [react()], base: './' });
