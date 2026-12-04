import { defineConfig } from 'astro/config';
import { createReadStream, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { extname, join, normalize, sep } from 'node:path';

/* Dev only: serve the repo root media/ folder (site photos and video) at /media/ and
   content.json at /content.json, so the local preview matches the live site.
   Builds and the live site are unchanged. */
const mediaDir = fileURLToPath(new URL('../media/', import.meta.url));
const types = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const devMedia = {
  name: 'apex-dev-media',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/content.json', (req, res, next) => {
      const file = fileURLToPath(new URL('../content.json', import.meta.url));
      try { statSync(file); } catch (e) { return next(); }
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      createReadStream(file).pipe(res);
    });
    server.middlewares.use('/media', (req, res, next) => {
      const rel = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^[\\/]+/, '');
      const file = join(mediaDir, rel);
      if (!file.startsWith(mediaDir.replace(/[\\/]$/, '') + sep)) return next();
      let st; try { st = statSync(file); } catch (e) { return next(); }
      if (!st.isFile()) return next();
      const type = types[extname(file).toLowerCase()] || 'application/octet-stream';
      const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
      if (range) {
        const start = range[1] ? +range[1] : 0, end = range[2] ? Math.min(+range[2], st.size - 1) : st.size - 1;
        res.writeHead(206, { 'Content-Type': type, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes' });
        return createReadStream(file, { start, end }).pipe(res);
      }
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes' });
      createReadStream(file).pipe(res);
    });
  },
};

export default defineConfig({
  build: { inlineStylesheets: 'always', format: 'file', assets: 'assets' },
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: { plugins: [devMedia] },
});
