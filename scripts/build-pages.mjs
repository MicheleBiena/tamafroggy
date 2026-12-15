import { spawnSync } from 'node:child_process';

const env = { ...process.env, TAMAFROGGY_BASE: '/tamafroggy/' };
for (const args of [['node_modules/typescript/bin/tsc', '--noEmit'], ['node_modules/vite/bin/vite.js', 'build']]) {
 const result = spawnSync(process.execPath, args, { env, stdio: 'inherit' });
 if (result.error) throw result.error;
 if (result.status !== 0) process.exit(result.status ?? 1);
}
