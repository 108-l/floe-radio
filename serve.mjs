import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, join, sep } from 'node:path';

const root = await realpath(fileURLToPath(new URL('./game/', import.meta.url)));
const types = { '.js':'text/javascript', '.html':'text/html', '.css':'text/css' };
const http = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
    const path = await realpath(join(root, pathname === '/' ? 'index.html' : decodeURIComponent(pathname)));
    const type = types[extname(path)];
    if (!path.startsWith(root + sep) || !type || !['GET','HEAD'].includes(req.method)) throw Error();
    const content = await readFile(path);
    res.writeHead(200, {
      'Content-Type': type + '; charset=utf-8', 'Cache-Control':'no-store',
      'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; object-src 'none'"
    });
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch {
    res.writeHead(404).end('Not found');
  }
});
http.listen(0,'127.0.0.1',()=>console.log('Floe Radio is on air at http://127.0.0.1:'+http.address().port+'/'));
