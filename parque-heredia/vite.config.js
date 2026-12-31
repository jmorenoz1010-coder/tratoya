import { defineConfig } from 'vite';

// el botón de deslizar es un componente de React; Preact lo ejecuta igual y pesa una décima parte
export default defineConfig({
  resolve: { alias: { 'react/jsx-runtime': 'preact/jsx-runtime', react: 'preact/compat' } },
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  build: { target: 'es2022', assetsInlineLimit: 0, rollupOptions: { input: ['index.html', 'cargar.html'] } },
});
