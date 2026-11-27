import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { PORTS } from '../game/core/gameConstants';
import { preparePortRoutes, routeKey } from '../game/navigation/portRoutes';

const output = 'game/navigation/generatedPortRoutes.json';
const sources = [
  'game/core/gameConstants.ts',
  'game/navigation/navigationConstants.ts',
  'game/navigation/navigation.ts',
  'game/navigation/landMask.ts',
  'game/navigation/portRoutes.ts',
  'scripts/generate-port-routes.ts',
];

async function sourceHash(): Promise<string> {
  const hash = createHash('sha256');
  for (const file of sources) {
    hash.update(file).update('\0').update((await readFile(file, 'utf8')).replace(/\r\n/g, '\n')).update('\0');
  }
  return hash.digest('hex');
}

async function main() {
  const hash = await sourceHash();
  if (process.argv.includes('--check')) {
    const generated = JSON.parse(await readFile(output, 'utf8')) as { sourceHash?: string };
    if (generated.sourceHash !== hash) throw new Error('Bundled routes are stale. Run npm run generate:routes.');
    console.log('Bundled route sources match.');
    return;
  }
  const { routes, unavailable } = await preparePortRoutes();
  if (unavailable.length) throw new Error(`Cannot generate routes: ${unavailable.join(', ')}`);
  const forwardRoutes = Object.fromEntries(PORTS.flatMap((from, i) => PORTS.slice(i + 1).flatMap((to) => {
    const key = routeKey(from.id, to.id);
    return routes[key] ? [[key, routes[key]]] : [];
  })));
  const payload = JSON.stringify({ sourceHash: hash, routes: forwardRoutes });
  await writeFile(output, `${payload}\n`, 'utf8');
  console.log(`Generated ${Object.keys(forwardRoutes).length} routes, ${Buffer.byteLength(payload)} bytes.`);
}

main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
