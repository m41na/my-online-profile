import { defineConfig, type Plugin } from 'vite';

// Serves Preact-rendered HTML in dev with Vite's module graph + HMR, so editing
// any .tsx, .css, .md, or .yaml file updates the page immediately.
// Build-time static generation lives in scripts/build.mjs (no Vite build step).
function ssgDevServer(): Plugin {
  return {
    name: 'kerbdrop-ssg-dev',
    configureServer(server) {
      const bumpContent = () => {
        const g = globalThis as Record<string, number>;
        g.__CONTENT_STAMP__ = (g.__CONTENT_STAMP__ || 0) + 1;
      };

      server.watcher.on('change', (file) => {
        const norm = file.replace(/\\/g, '/');
        if (norm.includes('/src/content/') || norm.includes('/src/data/')) {
          bumpContent();
        }
      });

      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        const rawUrl = (req.url || '/').split('?')[0];
        // Dev-only dual-site preview: / serves business (or SITE_TARGET default),
        // and /personal/ serves the personal site from the same dev server.
        const isPersonalPrefix = rawUrl === '/personal' || rawUrl.startsWith('/personal/');
        const routeUrl = isPersonalPrefix ? (rawUrl.slice('/personal'.length) || '/') : rawUrl;

        // Leave Vite internals and static asset requests to Vite itself.
        if (
          routeUrl.startsWith('/@vite') ||
          routeUrl.startsWith('/@fs') ||
          routeUrl.startsWith('/@id') ||
          routeUrl.startsWith('/node_modules') ||
          routeUrl.startsWith('/src/')
        ) {
          return next();
        }
        const lastSegment = routeUrl.split('/').pop() || '';
        if (lastSegment.includes('.') && !lastSegment.endsWith('.html')) {
          return next();
        }

        try {
          const mod = await server.ssrLoadModule('/src/server/render.tsx');
          const target = isPersonalPrefix
            ? 'personal'
            : (process.env.SITE_TARGET === 'personal' ? 'personal' : 'business');
          const result = mod.renderRoute(routeUrl, target, { mode: 'dev' });
          let html = await server.transformIndexHtml(routeUrl, result.html);
          if (isPersonalPrefix) {
            // Prefix site-internal page/anchor links with /personal once, via a
            // single pass callback — never chain partial string replacements.
            // Leave asset links (/favicon.svg, images, etc.) unprefixed.
            html = html.replace(/href="(\/[^"]*)"/g, (full, p1: string) => {
              if (p1.startsWith('/@') || /\.[a-z0-9]+$/i.test(p1.split('#')[0])) {
                return full;
              }
              return `href="/personal${p1}"`;
            });
          }
          const activeBusiness = target === 'business';
          const switcher = `<div style="position:fixed;bottom:16px;right:16px;z-index:9999;display:flex;gap:6px;align-items:center;padding:6px;background:#0B1220;border:1px solid rgba(255,255,255,0.2);border-radius:6px;box-shadow:0 10px 28px rgba(0,0,0,0.28);font:500 12px Inter,system-ui,sans-serif"><span style="color:#94a3b8;padding:0 6px;font-family:monospace;font-size:10px">PREVIEW</span><a href="/" style="padding:6px 10px;border-radius:3px;text-decoration:none;color:${activeBusiness ? '#fff' : '#cbd5e1'};background:${activeBusiness ? '#2563EB' : 'transparent'}">Business</a><a href="/personal/" style="padding:6px 10px;border-radius:3px;text-decoration:none;color:${!activeBusiness ? '#fff' : '#cbd5e1'};background:${!activeBusiness ? '#2563EB' : 'transparent'}">Personal</a></div>`;
          html = html.replace('</body>', `${switcher}</body>`);
          res.statusCode = result.status;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(html);
        } catch (err) {
          server.ssrFixStacktrace(err as Error);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end(`Render error:\n\n${(err as Error).stack || String(err)}`);
        }
      });
    },
  };
}

export default defineConfig({
  appType: 'custom',
  plugins: [ssgDevServer()],
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'preact',
  },
  server: {
    port: Number(process.env.PORT) || 5173,
    strictPort: false,
  },
});
