import http from 'http';
import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import routes from './config/routes.json' with { type: 'json' };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, '../public');
const htmlDir = path.join(publicDir, 'html');

const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml'
};

const header = await readFile(path.join(htmlDir, 'header.html'), 'utf-8');
const footer = await readFile(path.join(htmlDir, 'footer.html'), 'utf-8');

const send = (res, status, type, body) => {
    res.writeHead(status, { 'Content-Type': type });
    res.end(body);
};

const notFound = (res) =>
    send(res, 404, 'text/plain; charset=utf-8', '404 - страницата не е намерена');

const handle = async (req, res) => {
    const { pathname } = new URL(`http://localhost${req.url}`);

    if (pathname === '/health') {
        return send(res, 200, 'application/json', '{"status":"ok"}');
    }

    const page = routes[pathname];
    if (page) {
        const content = await readFile(path.join(htmlDir, page), 'utf-8');
        return send(res, 200, mimeTypes['.html'], `${header}\n${content}\n${footer}`);
    }

    const filePath = path.join(publicDir, decodeURIComponent(pathname));
    if (!filePath.startsWith(publicDir + path.sep)) return notFound(res);

    const data = await readFile(filePath);
    const type = mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    send(res, 200, type, data);
};

export const createServer = () =>
    http.createServer((req, res) => {
        handle(req, res).catch(() => notFound(res));
    });