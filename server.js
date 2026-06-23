const http = require('http');
const fs = require('fs');
const path = require('path');

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

http.createServer((req, res) => {
  let filePath = '.' + req.url.split('?')[0];
  if (filePath === './') filePath = './index.html';

  const ext = path.extname(filePath);
  const ctype = mime[ext] || 'text/html; charset=utf-8';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.readFileSync('./index.html'));
      return;
    }
    res.writeHead(200, { 'Content-Type': ctype });
    res.end(data);
  });
}).listen(8080, '0.0.0.0', () => {
  console.log('Server running at http://localhost:8080');
  console.log('LAN: http://172.20.10.3:8080');
});
