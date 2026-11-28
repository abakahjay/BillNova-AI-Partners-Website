import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';
import runtimeErrorOverlay from '@replit/vite-plugin-runtime-error-modal';

const rawPort = process.env.PORT;

if (rawPort && (Number.isNaN(Number(rawPort)) || Number(rawPort) <= 0)) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const port = Number(rawPort) || 5173;
const basePath = process.env.BASE_PATH || "/";

// if (!basePath) {
//   throw new Error('BASE_PATH environment variable is required but was not provided.');
// }

// Content-Security-Policy for production builds, as a <meta> tag (Render static site,
// no headers file): only this site's scripts run and the contact form may only post
// to the API it was built for. frame-ancestors needs a real header (Render settings).
const cspPlugin = {
  name: 'billnova-csp',
  apply: 'build',
  transformIndexHtml() {
    const env = loadEnv('production', process.cwd(), '');
    const url = env.VITE_API_BASE_URL || env.VITE_CONTACT_ENDPOINT || '';
    const api = /^https?:/.test(url) ? new URL(url).origin : 'https://fullbackendd.onrender.com';
    const csp = [
      "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:", "media-src 'self' blob:", "font-src 'self' data:",
      `connect-src 'self' ${api}`, "base-uri 'self'", "form-action 'self'", "object-src 'none'",
    ].join('; ');
    return [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' }];
  },
};

export default defineConfig({
  base: basePath,
  plugins: [
    cspPlugin,
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== 'production' && process.env.REPL_ID !== undefined
      ? [
          await import('@replit/vite-plugin-cartographer').then((module) =>
            module.cartographer({ root: path.resolve(import.meta.dirname, '..') }),
          ),
          await import('@replit/vite-plugin-dev-banner').then((module) =>
            module.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@assets': path.resolve(import.meta.dirname, '..', '..', 'attached_assets'),
    },
    dedupe: ['react', 'react-dom'],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist/public'),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: '0.0.0.0',
    allowedHosts: true,
    fs: { strict: true },
  },
  preview: {
    port,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});