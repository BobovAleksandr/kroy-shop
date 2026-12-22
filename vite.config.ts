import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { BRAND } from './src/brand';

// Собранный сайт живёт по адресу из brand.ts, в том числе в подпапке. При разработке – в корне.
const base = new URL(BRAND.url).pathname.replace(/\/*$/, '/');
export default defineConfig(({ command, isPreview }) => ({ base: command === 'build' || isPreview ? base : '/', plugins: [react()], server: { port: 5180, strictPort: true }, ssr: { noExternal: true } }));
