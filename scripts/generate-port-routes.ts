import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const output = 'game/navigation/generatedPortRoutes.json';
const sources = [
  'game/core/port/portConstants.ts', 'game/navigation/navigationConstants.ts',
  'game/navigation/navigation.ts', 'game/navigation/landMask.ts',
  'scripts/extract-searoute-network.py', 'scripts/evaluate-searoute.ts',
  'scripts/generate-port-routes.ts', 'third_party/searoute/marnet_plus_20km.gpkg',
];

async function sourceHash() {
  const hash = createHash('sha256');
  for (const file of sources) {
    const content = await readFile(file);
    hash.update(file).update('\0');
    hash.update(file.endsWith('.gpkg') ? content : Buffer.from(content.toString('utf8').replace(/\r\n/g, '\n'))).update('\0');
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
  const directory = await mkdtemp(join(tmpdir(), 'callofports-routes-'));
  try {
    const network = join(directory, 'network.json'), routes = join(directory, 'routes.json');
    execFileSync('python', ['scripts/extract-searoute-network.py', 'third_party/searoute/marnet_plus_20km.gpkg', network], { stdio: 'inherit' });
    execFileSync(process.execPath, ['--import', 'tsx', 'scripts/evaluate-searoute.ts', network, routes], { stdio: 'inherit' });
    const result = JSON.parse(await readFile(routes, 'utf8')) as object;
    await writeFile(output, `${JSON.stringify({ sourceHash: hash, ...result })}\n`);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
