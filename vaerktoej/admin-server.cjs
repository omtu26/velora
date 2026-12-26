// Starter admin-siden på din egen computer (http://localhost:5178/studio/).
// Bruges kun, hvis mappen skal bruges fra denne computer.
const http = require('http'), fs = require('fs'), path = require('path');
const rod = path.resolve(__dirname, '..');
const typer = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml' };
http.createServer((q, s) => {
  let sti = path.normalize(path.join(rod, decodeURIComponent(q.url.split('?')[0])));
  if (q.url.split('?')[0].endsWith('/')) sti = path.join(sti, 'index.html');
  if (!sti.startsWith(rod)) { s.writeHead(403); return s.end(); }
  fs.readFile(sti, (e, d) => {
    if (e) { s.writeHead(404); return s.end('Ikke fundet'); }
    s.writeHead(200, { 'Content-Type': typer[path.extname(sti).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    s.end(d);
  });
}).listen(5178, '127.0.0.1', () => console.log('Admin kører: http://localhost:5178/studio/  (luk vinduet for at stoppe)'));
