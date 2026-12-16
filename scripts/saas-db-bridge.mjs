import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:net';

// Some local Docker engines rewrite published addresses. Keep Postgres entirely
// unpublished and use local Docker exec for the disposable test connection.
const [container] = process.argv.slice(2);
if (!/^[a-f0-9]{64}$/.test(container ?? '')) throw new Error('Expected the disposable container ID.');
const label = execFileSync(
    'docker',
    ['inspect', '--format', '{{index .Config.Labels "dev.dallay.saas-smoke"}}', container],
    { encoding: 'utf8' },
).trim();
if (label !== 'true') throw new Error('Only the smoke database can be used.');

const sockets = new Set();
const server = createServer((socket) => {
    sockets.add(socket);
    const proxy = spawn('docker', ['exec', '-i', container, 'nc', '127.0.0.1', '5432'], {
        stdio: ['pipe', 'pipe', 'ignore'],
    });
    socket.pipe(proxy.stdin);
    proxy.stdout.pipe(socket);
    socket.on('error', () => socket.destroy());
    proxy.stdin.on('error', () => socket.destroy());
    proxy.on('error', () => socket.destroy());
    proxy.on('exit', () => socket.end());
    socket.on('close', () => {
        sockets.delete(socket);
        proxy.kill();
    });
});

for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
        for (const socket of sockets) socket.destroy();
        server.close();
    });
}
server.listen(0, '127.0.0.1', () => process.stdout.write(String(server.address().port)));
