// Check explicit clasp .gs and .js files locally. No project code is executed.
import { readFileSync, statSync } from 'node:fs';
import { extname } from 'node:path';
import { Script } from 'node:vm';

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('Usage: node v8-syntax-check.mjs Code.gs [Other.js ...]');
  process.exitCode = 2;
}
for (const file of files) {
  const label = JSON.stringify(file);
  let source;
  try {
    if (!['.gs', '.js'].includes(extname(file)) || !statSync(file).isFile()) {
      throw new Error();
    }
    source = readFileSync(file, 'utf8');
  } catch {
    console.error('INPUT ' + label + ' — choose a readable .gs or .js file');
    process.exitCode = 2;
    continue;
  }
  try {
    new Script(source, { filename: 'selected-file' });
    console.log('PARSED ' + label);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    const location = /^selected-file:(\d+)/.exec(error.stack);
    console.error('SYNTAX ' + label + (location ? ' line ' + location[1] : '') + ' — ' + error.message);
    process.exitCode ||= 1;
  }
}
