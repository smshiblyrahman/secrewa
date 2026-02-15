import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'SecureWA',
        short_name: 'SecureWA',
        theme_color: '#25D366',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,ico,png,svg}'] },
    }),
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  server: {
    port: 5173,
    proxy: {
      '/auth': { target: 'http://localhost:3001', changeOrigin: true },
      '/users': { target: 'http://localhost:3002', changeOrigin: true },
      '/messages': { target: 'http://localhost:3003', changeOrigin: true, ws: true },
      '/media': { target: 'http://localhost:3004', changeOrigin: true },
      '/calls': { target: 'http://localhost:3005', changeOrigin: true, ws: true },
      '/notifications': { target: 'http://localhost:3006', changeOrigin: true },
      '/groups': { target: 'http://localhost:3008', changeOrigin: true },
      '/search': { target: 'http://localhost:3009', changeOrigin: true },
    },
  },
});
