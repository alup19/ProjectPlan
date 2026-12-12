import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({ plugins: [react(), VitePWA({ registerType: 'prompt', includeAssets: ['icons/icon-180.png', 'template-pedido.xlsx'], manifest: { name: 'Pedidos', short_name: 'Pedidos', lang: 'pt-BR', display: 'standalone', orientation: 'portrait', theme_color: '#2563eb', background_color: '#f8fafc', icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, workbox: { globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,xlsx}'] } })] });
