import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function resolveLocalHttps(env: Record<string, string>) {
  const keyPath = env.VITE_HTTPS_KEY || path.resolve(process.cwd(), '.certs/localhost-key.pem');
  const certPath = env.VITE_HTTPS_CERT || path.resolve(process.cwd(), '.certs/localhost.pem');

  if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
    return undefined;
  }

  return {
    key: fs.readFileSync(keyPath),
    cert: fs.readFileSync(certPath),
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiGatewayTarget = env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8080';
  const httpsConfig = resolveLocalHttps(env);

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      strictPort: false,
      https: httpsConfig,
      headers: {
        'X-Frame-Options': 'SAMEORIGIN',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
      },
      proxy: {
        '/api': {
          target: apiGatewayTarget,
          changeOrigin: true,
        },
      },
    },
    preview: {
      port: 4173,
      https: httpsConfig,
    },
    build: {
      target: 'es2022',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router'],
            'antd-vendor': ['antd', '@ant-design/cssinjs', 'dayjs'],
            'query-vendor': ['@tanstack/react-query', 'axios'],
          },
        },
      },
    },
  };
});
