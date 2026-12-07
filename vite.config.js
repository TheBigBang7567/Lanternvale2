import { defineConfig } from 'vite';
export default defineConfig({ server: { host: '0.0.0.0', allowedHosts: true }, assetsInclude: ['**/*.glb'], build: { chunkSizeWarningLimit: 3000 } });
