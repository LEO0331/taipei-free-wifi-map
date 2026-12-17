/** Shared strict CSV syntax. Admission rules belong to each source contract. */
export function parseCsv(
  input: string,
  expectedColumns?: readonly string[],
): Record<string, string>[] {
  const text = input.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [],
    field = '',
    state: 'plain' | 'quoted' | 'closed' = 'plain';
  const endField = () => {
    row.push(field);
    field = '';
    state = 'plain';
  };
  const endRow = () => {
    endField();
    if (row.some((v) => v !== '')) rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (state === 'quoted') {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else state = 'closed';
      } else field += c;
      continue;
    }
    if (c === ',') {
      endField();
      continue;
    }
    if (c === '\r' || c === '\n') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      endRow();
      continue;
    }
    if (state === 'closed') throw new Error('Unexpected content after CSV closing quote.');
    if (c === '"') {
      if (field) throw new Error('Quote inside unquoted CSV field.');
      state = 'quoted';
    } else field += c;
  }
  if (state === 'quoted') throw new Error('CSV contains an unclosed quoted field.');
  if (field || row.length || state === 'closed') endRow();
  const [rawHeaders, ...body] = rows;
  if (!rawHeaders || !body.length) throw new Error('Empty CSV resource.');
  const headers = rawHeaders.map((h) => h.trim());
  if (headers.some((h) => !h) || new Set(headers).size !== headers.length)
    throw new Error('Empty or duplicate CSV columns.');
  if (
    expectedColumns &&
    (headers.length !== expectedColumns.length || expectedColumns.some((h) => !headers.includes(h)))
  )
    throw new Error('Unaccepted CSV schema drift.');
  return body.map((values) => {
    if (values.length !== headers.length) throw new Error('CSV row width mismatch.');
    return Object.fromEntries(headers.map((h, i) => [h, values[i]]));
  });
}
export const INVENTORY_COLUMNS = [
  'SITE_ID',
  'Agency Codes',
  'MINISTRY',
  'AGENCY',
  'STYPE',
  'NAME',
  'VENDOR_ID',
  'HOTSPOT_ID',
  'ZipCode',
  'county',
  'AREA',
  'ADDR',
  'LATITUDE',
  'LONGITUDE',
  'E-MINISTRY',
  'E_AGENCY',
  'E_STYPE',
  'E_NAME',
  'E_CITY',
  'E_AREA',
  'E_ADDR',
] as const;
export function parseInventoryCsv(bytes: Uint8Array) {
  return parseCsv(new TextDecoder('utf-8', { fatal: true }).decode(bytes), INVENTORY_COLUMNS).map(
    (row) => Object.fromEntries(Object.entries(row).map(([key, value]) => [key, value.trim()])),
  );
}
/** Always quote cells, neutralize spreadsheet formulas even after control/space prefixes. */
export function safeCsvCell(value: unknown): string {
  let text = typeof value === 'string' ? value : value == null ? '' : JSON.stringify(value);
  if (/^[\s\u0000-\u001f\uFEFF]*[=+@-]/u.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
