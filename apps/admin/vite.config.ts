import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Same origin as the API, so the SameSite=Strict `admin_session` cookie and the Date header
    // reach the page (SRS 5.3, spec W4 B2). Production does the same behind Caddy.
    proxy: { '/api': 'http://localhost:3000' },
  },
  test: {
    globals: true,
    environment: 'jsdom',
  },
});
