import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const base = 'http://127.0.0.1:18736/v1/projects/demo-sheet-catalog/databases/(default)/documents';
const read = name => readFile(new URL(name, import.meta.url), 'utf8');
const func = vm.runInNewContext((await read('catalog.gs')) + '\nFIRESTORE_CATALOG');
const lines = (await read('catalog.tsv')).trimEnd().split('\n').slice(1);
const rows = lines.map(line => {
  const [sku,item,stock,active] = line.split('\t');
  return [sku,item,Number(stock),active === 'TRUE'];
});
const rejected = [
  [[7,'Field notebook',0,true]],
  [['0007','Field notebook',0,true],['0007','Different item',3,false]],
  [['X','Field notebook',-1,true]],
  [['X','Field notebook',0,'FALSE']]
];
for (const invalid of rejected) assert.throws(() => func(invalid));
const commit = async body => {
  const response = await fetch(base + ':commit', {method:'POST',headers:{'Content-Type':'application/json'},body});
  return {status:response.status, data:await response.json()};
};
const current = async () => {
  const response = await fetch(base + '/catalog');
  assert.equal(response.status,200);
  const {documents = []} = await response.json();
  return Object.fromEntries(documents.map(doc=>[doc.name.split('/').pop(), {
    item: doc.fields.item.stringValue,
    stock: doc.fields.stock.integerValue,
    active: doc.fields.active.booleanValue
  }]));
};

const before = await current();
assert.equal(Object.keys(before).length,0,'Use a fresh local emulator. Prior documents were left intact.');
const generated = func(rows);
const supplied = process.argv[2] ? await readFile(process.argv[2],'utf8') : generated;
assert.deepEqual(JSON.parse(supplied), JSON.parse(generated));
const first = await commit(supplied);
assert.equal(first.status,200);
assert.equal(first.data.writeResults.length,3);
const expected = Object.fromEntries(rows.map(([sku,item,stock,active]) => [sku,{item,stock:String(stock),active}]));
assert.deepEqual(await current(), expected);
const repeated = await commit(generated);
assert.equal(repeated.status,409);
assert.equal(repeated.data.error.status,'ALREADY_EXISTS');
const mixed = await commit(func([['NEW-1','Would be new',5,true],['0007','Would replace notebook',99,false]]));
assert.equal(mixed.status,409);
assert.equal(mixed.data.error.status,'ALREADY_EXISTS');
const after = await current();
assert.deepEqual(after,expected);
console.log(JSON.stringify({initial:first.status,replay:repeated.data.error.status,mixed:mixed.data.error.status,after,
  newRowAbsent:!Object.hasOwn(after,'NEW-1'),inputChecks:rejected.length},null,2));
