// Smoke test for the Fastify benchmark harness used in this directory.
//
// The benchmarks/ subproject pins its own dependency tree (separate from the
// hyper-express library) that includes fastify and its transitive router
// find-my-way, purely to compare hyper-express's performance against other
// frameworks. Bumping fastify/find-my-way here does not touch the shipped
// hyper-express library, but a fastify minor bump can change route matching
// behavior in fastify itself, so this boots the actual Fastify app used by
// the harness (setup/fastify.js) and confirms its one real route still
// responds with a 200 and the expected body/headers.
//
// Run with: node smoke-test.js

import Fastify from './setup/fastify.js';

const PORT = 3999;
const HOST = 'localhost';

async function main() {
    await new Promise((resolve, reject) => {
        Fastify.listen({ port: PORT, host: HOST }, (err) => {
            if (err) return reject(err);
            resolve();
        });
    });

    try {
        const response = await fetch(`http://${HOST}:${PORT}/`);
        if (response.status !== 200) {
            throw new Error(`Expected HTTP 200 from Fastify benchmark server, got ${response.status}`);
        }

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('text/html')) {
            throw new Error(`Expected content-type text/html, got "${contentType}"`);
        }

        const body = await response.text();
        if (!body.includes('Fastify')) {
            throw new Error('Expected response body to mention the Fastify server name');
        }

        console.log(`[SMOKE TEST] Fastify benchmark server responded 200 on GET / with content-type "${contentType}"`);
        console.log('[SMOKE TEST] PASSED');
    } finally {
        await Fastify.close();
    }
}

main().catch((error) => {
    console.error('[SMOKE TEST] FAILED');
    console.error(error);
    process.exitCode = 1;
});
