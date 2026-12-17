import assert from 'node:assert/strict';
import test from 'node:test';
import { parseCsv, parseInventoryCsv, INVENTORY_COLUMNS, safeCsvCell } from '../src/lib/csv.js';

test('parseCsv removes a UTF-8 BOM and preserves quoted commas', () => {
  const rows = parseCsv('\uFEFFNAME,ADDR\r\n"City Hall","No. 1, City Road"\r\n');
  assert.deepEqual(rows, [{ NAME: 'City Hall', ADDR: 'No. 1, City Road' }]);
});

test('parseCsv handles escaped quotes and line breaks inside fields', () => {
  const rows = parseCsv('NAME,ADDR\n"Wi-Fi ""A""","First line\nSecond line"\n');
  assert.equal(rows[0]?.NAME, 'Wi-Fi "A"');
  assert.equal(rows[0]?.ADDR, 'First line\nSecond line');
});

test('parseCsv rejects an unclosed quoted field', () => {
  assert.throws(() => parseCsv('NAME,ADDR\n"Broken,Address\n'), /unclosed quoted field/i);
});

test('CSV boundary distinguishes blank lines, CR-only lines, empty cells, and EOF', () => {
  assert.deepEqual(parseCsv(' A , B \r\nx,y\r\n\r\n,z\r""', ['B', 'A']), [
    { A: 'x', B: 'y' },
    { A: '', B: 'z' },
  ]);
  assert.deepEqual(parseCsv('A,B\nlast,""'), [{ A: 'last', B: '' }]);
  assert.deepEqual(parseCsv('A,B\rfirst,second\rlast,third'), [
    { A: 'first', B: 'second' },
    { A: 'last', B: 'third' },
  ]);
  assert.deepEqual(parseCsv('A,B\na,\uFEFFb'), [{ A: 'a', B: '\uFEFFb' }]);
  assert.throws(() => parseCsv('A,B\n   "a",b'), /Quote inside unquoted/);
  assert.throws(() => parseCsv('A,B\n"a"x,b'), /Unexpected content after/);
  assert.throws(() => parseCsv('A,B\nshort'), /row width mismatch/);
  assert.throws(() => parseCsv('A,B\nlong,row,extra'), /row width mismatch/);
  assert.throws(() => parseCsv('A, A\nx,y'), /Empty or duplicate CSV columns/);
  assert.throws(() => parseCsv('A, \nx,y'), /Empty or duplicate CSV columns/);
  assert.throws(() => parseCsv('A,B'), /Empty CSV resource/);
  assert.throws(() => parseCsv('A,B\nx,y', ['A', 'C']), /schema drift/);
  assert.throws(() => parseCsv('A,B\nx,y', ['A']), /schema drift/);
});

test('inventory UTF-8 admission and CSV export values are exact', () => {
  const row = INVENTORY_COLUMNS.map((_, i) => (i === 0 ? ' site ' : i === 3 ? ' 機關 ' : '')).join(
    ',',
  );
  const encoded = new TextEncoder().encode(INVENTORY_COLUMNS.join(',') + '\n' + row);
  const got = parseInventoryCsv(encoded);
  assert.equal(got[0].SITE_ID, 'site');
  assert.equal(got[0].AGENCY, '機關');
  assert.equal(got[0].HOTSPOT_ID, '');
  assert.throws(() => parseInventoryCsv(new Uint8Array([0xff, 0xfe])), /encoding/i);
  assert.throws(() => parseInventoryCsv(new TextEncoder().encode('A,B\nx,y')), /schema drift/);
  assert.equal(safeCsvCell(null), '""');
  assert.equal(safeCsvCell(undefined), '""');
  assert.equal(safeCsvCell(42), '"42"');
  assert.equal(safeCsvCell({ a: 1 }), '"{""a"":1}"');
  assert.equal(safeCsvCell('abc=def'), '"abc=def"');
  assert.equal(safeCsvCell('\t+1'), '"\'\t+1"');
});
