import { copyFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(process.argv[2] || 'workspace-rehearsals-0.1.0.mcpb');
const staging = await mkdtemp(join(tmpdir(), 'workspace-rehearsals-'));
const files = [
  'LICENSE',
  'mcp-examples/gemini-runtime.mjs',
  'mcp-examples/GEMINI-NOTICES.txt',
  'examples/club-cookbook/Code.gs',
  'examples/club-cookbook/recipes.csv',
  'examples/club-cookbook/LICENSE.txt',
  'examples/koha-holdings/Code.gs',
  'examples/koha-holdings/holdings.tsv',
  'examples/koha-holdings/LICENSE.txt',
  'examples/survey-legs/waypoint-table.gs',
  'examples/survey-legs/waypoints.csv',
  'examples/survey-legs/LICENSE',
];
try {
  await copyFile(join(root, 'mcp-examples/desktop/manifest.json'), join(staging, 'manifest.json'));
  for (const file of files) {
    await mkdir(dirname(join(staging, file)), { recursive: true });
    await copyFile(join(root, file), join(staging, file));
  }
  execFileSync('mcpb', ['pack', staging, output], { stdio: 'inherit' });
} finally {
  await rm(staging, { recursive: true, force: true });
}
