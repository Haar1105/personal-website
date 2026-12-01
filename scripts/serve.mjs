import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const host = '127.0.0.1';
const args = process.argv.slice(2);
const portOption = args.indexOf('--port');
const port = portOption < 0 ? 4173 : Number(args[portOption + 1]);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Choose a port between 1024 and 65535.');
if (!existsSync(resolve(root, 'index.html'))) throw new Error('Build the site with pnpm build before running the preview.');

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.json': 'application/json; charset=utf-8', '.pdf': 'application/pdf',
};

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    const pathname = decodeURIComponent(new URL(request.url ?? '/', `http://${host}`).pathname);
    const file = resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
    const requested = relative(root, file);
    if (requested === '..' || requested.startsWith(`..${sep}`)) { response.writeHead(403).end(); return; }
    const details = await stat(file);
    if (!details.isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, {
      'content-type': types[extname(file)] ?? 'application/octet-stream', 'content-length': details.size,
      'x-content-type-options': 'nosniff', 'cache-control': 'no-cache',
    });
    if (request.method === 'HEAD') response.end();
    else createReadStream(file).on('error', () => response.destroy()).pipe(response);
  } catch (error) {
    response.writeHead(error instanceof URIError ? 400 : 404).end();
  }
});

function listen(candidate, attemptsRemaining) {
  const onError = error => {
    server.removeListener('listening', onListening);
    if (error.code === 'EADDRINUSE' && attemptsRemaining > 0 && candidate < 65535) listen(candidate + 1, attemptsRemaining - 1);
    else { process.stderr.write(`${error.message}\n`); process.exitCode = 1; }
  };
  const onListening = () => {
    server.removeListener('error', onError);
    const url = `http://${host}:${candidate}/`;
    process.stdout.write(`Haar's World is running at ${url}\nPress Ctrl+C to stop.\n`);
    if (!args.includes('--open')) return;
    const launcher = process.platform === 'win32' ? 'explorer.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open';
    const browser = spawn(launcher, [url], { stdio: 'ignore', detached: true });
    browser.on('error', () => process.stderr.write(`Open ${url} in your browser.\n`));
    browser.unref();
  };
  server.once('error', onError);
  server.once('listening', onListening);
  server.listen(candidate, host);
}

listen(port, portOption < 0 ? 10 : 0);
