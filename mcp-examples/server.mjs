import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { parse } from 'csv-parse/sync';
import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod/v4';

const examplesRoot = new URL('../examples/', import.meta.url);
const publicRoot = 'https://github.com/bulldo-gs/apps-script-snippets/tree/main/examples/';
const catalog = [
  {
    id: 'club-cookbook',
    title: 'Select approved Google Forms recipe submissions for a printable club cookbook',
    source: 'Code.gs', fixture: 'recipes.csv', functionName: 'COOKBOOK_APPROVED',
    edge: 'Withhold the first approved submission; keep the second submission with the same title.',
    change(rows) { rows[1][0] = 'Withheld'; }
  },
  {
    id: 'koha-holdings',
    title: 'Group multiple library copy barcodes under the right title in Koha MARCXML',
    source: 'Code.gs', fixture: 'holdings.tsv', functionName: 'WORKSHOP_MARC_XML',
    edge: 'Reuse the first copy barcode on the second data row; the source should reject it.',
    expectedError: 'Repeated barcode on row 3.',
    change(rows) { rows[2][2] = rows[1][2]; }
  },
  {
    id: 'survey-legs',
    title: 'Prepare spreadsheet waypoints for a QGIS trip model after columns move',
    source: 'waypoint-table.gs', fixture: 'waypoints.csv', functionName: 'WAYPOINT_TABLE',
    edge: 'Reverse the order of all six source columns; return them in the standard order.',
    change(rows) { for (const row of rows) row.reverse(); }
  }
];

const server = new McpServer({ name: 'bulldogs-workspace-rehearsals', version: '0.1.0' });
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const resourceURI = (example, kind) => 'bulldogs://examples/'+example.id+'/'+kind;
async function readExampleFile(example, filename) {
  return readFile(new URL(example.id+'/'+filename, examplesRoot), 'utf8');
}
function output(value) {
  return { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }], structuredContent: value };
}
for (const example of catalog) {
  for (const kind of ['source', 'fixture']) {
    const filename = example[kind];
    server.registerResource(example.id+'-'+kind, resourceURI(example, kind), {
      title: example.id+' — '+filename,
      description: kind === 'source' ? 'The checked-in Apps Script used by the rehearsal.' : 'The original synthetic input shipped with the workshop.',
      mimeType: kind === 'source' ? 'text/javascript' : filename.endsWith('.tsv') ? 'text/tab-separated-values' : 'text/csv'
    }, async uri => ({ contents: [{ uri: uri.href, text: await readExampleFile(example, filename) }] }));
  }
}
server.registerTool('list_workspace_examples', {
  title: 'Find a Google Workspace practice example',
  description: 'List the three available spreadsheet jobs with their source, fixture, worked example and comparison case. Use this before choosing a rehearsal.',
  inputSchema: z.strictObject({}),
  outputSchema: z.object({
    examples: z.array(z.object({
      id: z.string(), job: z.string(), comparison: z.string(),
      source: z.string(), fixture: z.string(), guide: z.string()
    }))
  }),
  annotations
}, async () => output({ examples: catalog.map(example => ({
  id: example.id, job: example.title, comparison: example.edge,
  source: resourceURI(example, 'source'), fixture: resourceURI(example, 'fixture'),
  guide: publicRoot+example.id
})) }));

server.registerTool('rehearse_workspace_example', {
  title: 'Run a published Apps Script on its practice rows',
  description: 'Execute a checked-in custom function locally using its bundled example rows. Choose original or comparison. Returns the actual result, including an expected rejection for a reused barcode.',
  inputSchema: z.strictObject({
    example: z.enum(['club-cookbook', 'koha-holdings', 'survey-legs']).describe('Choose an id from list_workspace_examples.'),
    scenario: z.enum(['original', 'comparison']).describe('Use the published fixture unchanged, or apply the listed comparison.')
  }),
  outputSchema: z.object({
    example: z.string(), scenario: z.string(), function: z.string(),
    input: z.array(z.array(z.string())), source: z.string(), guide: z.string(),
    outcome: z.enum(['returned', 'rejected_fixture']),
    result: z.union([z.string(), z.array(z.array(z.string()))]).optional(),
    message: z.string().optional()
  }),
  annotations
}, async ({ example: id, scenario }) => {
  const example = catalog.find(entry => entry.id === id);
  const [source, fixture] = await Promise.all([
    readExampleFile(example, example.source), readExampleFile(example, example.fixture)
  ]);
  const rows = parse(fixture, {
    delimiter: example.fixture.endsWith('.tsv') ? '\t' : ',',
    skip_empty_lines: true, bom: true
  });
  if (scenario === 'comparison') example.change(rows);
  const details = {
    example: id, scenario, function: example.functionName, input: rows,
    source: resourceURI(example, 'source'), guide: publicRoot+example.id
  };
  // Both the file and the callable are selected from the fixed catalog above.
  try {
    const result = runInNewContext(source+'\n'+example.functionName+'(rows)', { rows }, {
      filename: example.source, timeout: 1000, contextCodeGeneration: { strings: false, wasm: false }
    });
    return output({ ...details, outcome: 'returned', result });
  } catch (error) {
    if (scenario === 'comparison' && error.message === example.expectedError) {
      return output({ ...details, outcome: 'rejected_fixture', message: error.message });
    }
    throw error;
  }
});
await server.connect(new StdioServerTransport());
