import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const directory = fileURLToPath(new URL('.', import.meta.url));
const packages = ['@modelcontextprotocol/core', '@modelcontextprotocol/server', 'csv-parse', 'zod'];
const notices = ['Third-party components included in the Gemini CLI runtime bundle.'];
for (const name of packages) {
  const packageRoot = new URL('./node_modules/' + name + '/', import.meta.url);
  const manifest = JSON.parse(await readFile(new URL('package.json', packageRoot), 'utf8'));
  const license = await readFile(new URL('LICENSE', packageRoot), 'utf8');
  notices.push(name + ' ' + manifest.version + ' (' + manifest.license + ')\n\n' + license.trimEnd());
}

// Gemini's Git installer copies the repository without running npm or an install hook.
const args = [
  'exec', '--yes', '--package=esbuild@0.28.2', '--', 'esbuild', 'server.mjs',
  '--bundle', '--format=esm', '--platform=node', '--target=node20', '--minify',
  '--legal-comments=eof', '--outfile=gemini-runtime.mjs',
  '--banner:js=// Generated from server.mjs by build-gemini.mjs. License notices: GEMINI-NOTICES.txt.'
];
const npmCLI = process.env.npm_execpath;
if (!npmCLI) throw new Error('Run npm run build:gemini from mcp-examples.');
const build = spawnSync(process.execPath, [npmCLI, ...args], { cwd: directory, stdio: 'inherit' });
if (build.error) throw build.error;
if (build.status !== 0) throw new Error('esbuild did not finish successfully.');
await writeFile(new URL('GEMINI-NOTICES.txt', import.meta.url), notices.join('\n\n') + '\n');
