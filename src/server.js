import { createServer } from './app.js';

const PORT = Number(process.env.PORT) || 3000;
const server = createServer();

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

process.on('SIGTERM', () => server.close());