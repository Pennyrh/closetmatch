import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Lets the client use VITE_API_URL=/api: requests are forwarded to the Express API.
    proxy: { '/api': 'http://localhost:3000' },
  },
});
