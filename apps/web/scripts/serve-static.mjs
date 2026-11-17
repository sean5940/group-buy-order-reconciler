// 인수 시험 전용 정적 서버. 사용법: node scripts/serve-static.mjs <디렉토리> <포트>
// out/ 을 그대로 내고 trailingSlash 경로(/pricing/)에는 index.html 을 돌려준다.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const [dirArg, portArg] = process.argv.slice(2);
if (!dirArg || !portArg) {
  console.error('사용법: node scripts/serve-static.mjs <디렉토리> <포트>');
  process.exit(1);
}

const root = path.resolve(dirArg);
const port = Number(portArg);

const MIME = {
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.png': 'image/png',
};

// 파일이면 그 경로를, 아니면 null 을 돌려준다.
function fileIfExists(candidate) {
  try {
    return fs.statSync(candidate).isFile() ? candidate : null;
  } catch {
    return null;
  }
}

function isDirectory(candidate) {
  try {
    return fs.statSync(candidate).isDirectory();
  } catch {
    return false;
  }
}

// 요청 경로를 실제 파일 경로로 바꾼다. 루트 밖이면 'forbidden', 없으면 null.
function resolveFile(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return 'forbidden';
  }
  if (decoded.includes('\0')) return 'forbidden';

  const target = path.join(root, decoded);
  if (target !== root && !target.startsWith(root + path.sep)) return 'forbidden';

  if (decoded.endsWith('/') || isDirectory(target)) {
    return fileIfExists(path.join(target, 'index.html'));
  }
  const direct = fileIfExists(target);
  if (direct) return direct;
  if (path.extname(target) === '') {
    return fileIfExists(`${target}.html`) ?? fileIfExists(path.join(target, 'index.html'));
  }
  return null;
}

function send(res, status, file) {
  const type = MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream';
  res.writeHead(status, { 'Content-Type': type });
  const stream = fs.createReadStream(file);
  // 읽다가 실패해도 서버가 죽지 않게 이 응답만 끊는다.
  stream.on('error', () => res.destroy());
  stream.pipe(res);
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url ?? '/').split('?')[0].split('#')[0];
  const file = resolveFile(urlPath);

  if (file === 'forbidden') {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403');
    return;
  }
  if (file) {
    send(res, 200, file);
    return;
  }
  const notFound = fileIfExists(path.join(root, '404.html'));
  if (notFound) {
    send(res, 404, notFound);
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('404');
});

server.listen(port, '127.0.0.1', () => {
  console.log(`serving ${root} on http://127.0.0.1:${port}`);
});
