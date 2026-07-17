import http from 'http';
import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import routes from './config/routes.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const cache = new Map();

const getContentType = (filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
        '.html': 'text/html; charset=utf-8',
        '.css':  'text/css',
        '.js':   'text/javascript',
        '.json': 'application/json',
        '.png':  'image/png',
        '.jpg':  'image/jpg',
        '.svg':  'image/svg+xml'
    };
    return mimeTypes[ext] || 'application/octet-stream';
};

const handleStatic = async (req, res) => {
    const reqName = path.extname(req.url);
    if(!reqName) return false;

    try{
        const filePath = path.join(__dirname, '../public', req.url);
        const data = await readFile(filePath);

        res.writeHead(200, { 'Content-type': getContentType(filePath) });
        res.end(data);
        return true;
    } catch(err) {
        return false;
    }
};

const loadTemplates = async () => {
    const header = await readFile(path.join(__dirname, '../public/html/header.html'), 'utf-8');
    const footer = await readFile(path.join(__dirname, '../public/html/footer.html'), 'utf-8');
    cache.set('header', header);
    cache.set('footer', footer);
};

const server = http.createServer(async (req, res) => {
    const isStatic = await handleStatic(req, res);
    if(isStatic) return;

    if(req.method === 'POST' && req.url === '/login')
    {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', async () => {
            console.log("Данни от формата:", body);
            
            res.end("Данните бяха получени!");
        });
        return;
    }

    const url = req.url === '/' ? '/' : req.url.replace(/\/$/, "");
    const pageFile = routes[url] || '404.html';

    try{
        const content = await readFile(path.join(__dirname, '../public/html/', pageFile), 'utf-8');

        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8'});
        res.end(`${cache.get('header')}\n${content}\n${cache.get('footer')}`);
    } catch(err){
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 - страницата не е намерена');
    }
});

await loadTemplates();
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});