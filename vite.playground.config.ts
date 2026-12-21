// Dev-only playground for trying every component (QA and development). Not part of the library build.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'playground',
  plugins: [react()],
  server: { port: 5190 },
});
