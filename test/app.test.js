import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../src/app.js';

const server = createServer();
let baseUrl;

before(async () => {
    await new Promise((resolve) => server.listen(0, resolve));
    baseUrl = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test('home page loads', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    assert.match(await res.text(), /Техно Системс/);
});

test('health check responds', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: 'ok' });
});

test('files outside public are blocked', async () => {
    const res = await fetch(`${baseUrl}/..%2fpackage.json`);
    assert.equal(res.status, 404);
});