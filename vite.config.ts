import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

function stripeDevApiPlugin() {
  return {
    name: 'stripe-dev-api',
    configureServer(server: any) {
      server.middlewares.use(async (req: any, res: any, next: any) => {
        if (req.url?.startsWith('/api/create-checkout-session') && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk: any) => { body += chunk; });
          req.on('end', async () => {
            try {
              const { default: handler } = await import('./api/create-checkout-session.ts');
              req.body = body ? JSON.parse(body) : {};
              await handler(req, res);
            } catch (err: any) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        if (req.url?.startsWith('/api/create-portal-session') && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk: any) => { body += chunk; });
          req.on('end', async () => {
            try {
              const { default: handler } = await import('./api/create-portal-session.ts');
              req.body = body ? JSON.parse(body) : {};
              await handler(req, res);
            } catch (err: any) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        if (req.url?.startsWith('/api/instagram-publish') && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk: any) => { body += chunk; });
          req.on('end', async () => {
            try {
              const { default: handler } = await import('./api/instagram-publish.ts');
              req.body = body ? JSON.parse(body) : {};
              res.status = (code: number) => {
                res.statusCode = code;
                return {
                  json: (obj: any) => {
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify(obj));
                  },
                  send: (txt: any) => res.end(txt)
                };
              };
              await handler(req, res);
            } catch (err: any) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        if (req.url?.startsWith('/api/cron-instagram')) {
          try {
            const { default: handler } = await import('./api/cron-instagram.ts');
            const urlObj = new URL(req.url, 'http://localhost:3000');
            req.query = Object.fromEntries(urlObj.searchParams.entries());
            res.status = (code: number) => {
              res.statusCode = code;
              return {
                json: (obj: any) => {
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify(obj));
                },
                send: (txt: any) => res.end(txt)
              };
            };
            await handler(req, res);
          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err.message }));
          }
          return;
        }

        next();
      });
    }
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss(), stripeDevApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâ€”file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    build: {
      target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('firebase')) {
                return 'vendor-firebase';
              }
              if (id.includes('pdfjs-dist') || id.includes('jszip')) {
                return 'vendor-migration';
              }
              if (id.includes('jspdf') || id.includes('html2canvas')) {
                return 'vendor-pdf';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
              return 'vendor';
            }
          },
        },
      },
      chunkSizeWarningLimit: 1000,
    },
  };
});
