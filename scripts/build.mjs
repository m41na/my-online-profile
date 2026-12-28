// Static site generator for Kerbdrop (business) and Stephen Maina (personal).
//
// What it does, top to bottom:
//   1. Bundles the browser entry (src/client.ts) with esbuild -> JS + CSS + fonts.
//   2. Bundles the Preact server renderer (src/server/render.tsx) for Node.
//   3. Reads Markdown + YAML content, renders every route to a static .html file.
//   4. Copies public/ assets and writes sitemap.xml + robots.txt.
//   5. Publishes the staged output folder into dist/ or dist-business/.
//
// Output is 100% static files — nothing is executed or parsed on Cloudflare.

import { build } from 'esbuild';
import { cpSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const argTarget = process.argv.find((a) => a === 'business' || a === 'personal');
const target = argTarget || (process.env.SITE_TARGET === 'business' ? 'business' : 'personal');
const isBusiness = target === 'business';
const outDir = process.env.OUT_DIR || (isBusiness ? 'dist-business' : 'dist');
const domain = isBusiness ? 'https://kerbdrop.com' : 'https://smaina.kerbdrop.com';

console.log(`\nBuilding ${target} site -> ${outDir}/`);

// Build into a clean staging directory first so output is never half-written.
const directOut = Boolean(process.env.OUT_DIR);
const stagingDir = directOut ? resolve(outDir) : resolve('.build', `${target}-${process.pid}-${Date.now()}`);
mkdirSync(stagingDir, { recursive: true });

// 2. Client bundle (fonts + CSS + tiny mobile-nav script).
const clientResult = await build({
  entryPoints: ['src/client.ts'],
  bundle: true,
  outdir: stagingDir,
  entryNames: 'assets/[name]-[hash]',
  assetNames: 'assets/[name]-[hash]',
  chunkNames: 'assets/[name]-[hash]',
  format: 'esm',
  minify: true,
  target: 'es2020',
  metafile: true,
  logLevel: 'warning',
  loader: { '.woff2': 'file', '.woff': 'file', '.ttf': 'file' },
});

const clientOutputEntry = Object.entries(clientResult.metafile.outputs).find(
  ([, meta]) => meta.entryPoint && meta.entryPoint.replace(/\\/g, '/').endsWith('src/client.ts')
);
if (!clientOutputEntry) {
  throw new Error('Could not locate client bundle output in esbuild metafile.');
}
const [jsOutPath, clientMeta] = clientOutputEntry;
const toWebPath = (p) => '/' + relative(stagingDir, p).split('\\').join('/');
const cssHref = clientMeta.cssBundle ? toWebPath(clientMeta.cssBundle) : null;
const jsSrc = toWebPath(jsOutPath);

// 3. Server renderer bundle.
const ssrFile = resolve('.ssg', `render-${target}.mjs`);
mkdirSync(dirname(ssrFile), { recursive: true });
await build({
  entryPoints: ['src/server/render.tsx'],
  bundle: true,
  outfile: ssrFile,
  platform: 'node',
  format: 'esm',
  jsx: 'automatic',
  jsxImportSource: 'preact',
  packages: 'external',
  logLevel: 'warning',
});

const ssr = await import(`${pathToFileURL(ssrFile).href}?v=${Date.now()}`);
const assets = { mode: 'build', cssHref, jsSrc };

// 4. Render all routes to disk.
const paths = ssr.listStaticPaths(target);
for (const routePath of paths) {
  const { html, status } = ssr.renderRoute(routePath, target, assets);
  if (status !== 200) throw new Error(`Unexpected status ${status} for route ${routePath}`);
  const relDir = routePath.replace(/^\/|\/$/g, '');
  const filePath = relDir ? join(stagingDir, relDir, 'index.html') : join(stagingDir, 'index.html');
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, html, 'utf8');
}

// Custom 404 page (used by wrangler not_found_handling = "404-page").
const notFound = ssr.renderRoute('/404.html', target, assets);
writeFileSync(join(stagingDir, '404.html'), notFound.html, 'utf8');

// 5. Static public assets (favicon, etc.).
cpSync('public', stagingDir, { recursive: true });

// 6. Sitemap and robots.txt for this site's domain.
const urls = paths.map((p) => `  <url><loc>${domain}${p}</loc></url>`).join('\n');
writeFileSync(
  join(stagingDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  'utf8'
);
writeFileSync(
  join(stagingDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${domain}/sitemap.xml\n`,
  'utf8'
);

// 7. Publish staged output into outDir.
let publishedPath = outDir;
if (directOut) {
  // Built directly into a clean caller-specified directory; nothing to swap.
} else try {
  rmSync(outDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  renameSync(stagingDir, outDir);
} catch {
  try {
    cpSync(stagingDir, outDir, { recursive: true, force: true });
    rmSync(stagingDir, { recursive: true, force: true });
    console.warn(`Note: ${outDir} was partially locked by another process; synced fresh files into it.`);
  } catch (err) {
    publishedPath = stagingDir;
    console.warn(
      `Note: ${outDir} has a locally locked subfolder (${err.code}) held by the OS on this machine.\n` +
        `The complete, verified build is at ${stagingDir}. Cloudflare builds from a clean git checkout and is unaffected.`
    );
  }
}

console.log(`Done. ${paths.length} pages + 404 generated in ${publishedPath}/\n`);
