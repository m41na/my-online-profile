// Serves a prebuilt static folder locally (for checking the exact Cloudflare output).
// Usage: npm run preview            (serves dist-business if present, else dist)
//        npm run preview -- --target personal --port 4174

import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
};

const explicitTarget = getArg('--target', null) || process.env.SITE_TARGET;
let root = explicitTarget === 'personal' ? 'dist' : 'dist-business';
if (root === 'dist-business' && !existsSync(root)) root = 'dist';

const port = Number(getArg('--port', process.env.PORT || '4173'));
const host = getArg('--host', '0.0.0.0');

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json',
};

createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const safeRel = normalize(urlPath).replace(/^(\.\.(\/|\\|$))+/, '');
  let filePath = join(root, safeRel);

  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, 'index.html');
  } else if (!existsSync(filePath) && !extname(filePath)) {
    filePath = join(filePath, 'index.html');
  }

  if (existsSync(filePath) && statSync(filePath).isFile()) {
    res.writeHead(200, { 'Content-Type': mime[extname(filePath)] || 'application/octet-stream' });
    res.end(readFileSync(filePath));
    return;
  }

  const notFoundFile = join(root, '404.html');
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(existsSync(notFoundFile) ? readFileSync(notFoundFile) : '<h1>404 Not Found</h1>');
}).listen(port, host, () => {
  console.log(`Previewing ${root}/ at http://localhost:${port}/`);
});
