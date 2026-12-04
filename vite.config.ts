import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Göreli taban: site GitHub Pages gibi bir alt klasörde (/zirve-energy/) de çalışır
  base: './',
  plugins: [tailwindcss()],
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
});
