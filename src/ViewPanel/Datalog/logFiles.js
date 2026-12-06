export function logFilePath(file) {
  return file.webkitRelativePath || file.name;
}

export function createFileTree(files) {
  const root = { folders: new Map(), files: [] };
  const sorted = [...files].sort((a, b) => logFilePath(a).localeCompare(logFilePath(b), undefined, { numeric: true }));
  for (const file of sorted) {
    const parts = logFilePath(file).split('/');
    parts.pop();
    let node = root;
    for (const name of parts) {
      if (!node.folders.has(name)) node.folders.set(name, { folders: new Map(), files: [] });
      node = node.folders.get(name);
    }
    node.files.push(file);
  }
  return root;
}

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === '"' && quoted && text[index + 1] === '"') {
      field += '"';
      index++;
    } else if (char === '"' && (quoted || !field)) {
      quoted = !quoted;
    } else if (!quoted && (char === ',' || char === '\r' || char === '\n')) {
      row.push(field);
      field = '';
      if (char === ',') continue;
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
      if (char === '\r' && text[index + 1] === '\n') index++;
    } else {
      field += char;
    }
  }
  if (quoted) throw new Error('CSV 有未關閉的引號。');
  if (row.length || field) rows.push([...row, field]);
  return rows;
}

function parseTimestamp(value, day) {
  const text = value?.trim();
  if (!text) return NaN;
  if (/^\d{10}$/.test(text)) return Number(text) * 1000;
  if (/^\d{13}$/.test(text)) return Number(text);
  const dateTime = /^\d{1,2}:\d{2}:\d{2}/.test(text) && day ? day + 'T' + text.replace(/^([0-9]):/, '0$1:') : text;
  const normalized = dateTime.replaceAll('/', '-').replace(' ', 'T');
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(normalized)) return NaN;
  return Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized) ? normalized : normalized + '+08:00');
}

export function prepareCsv(text, path) {
  const [header, ...rows] = parseCsv(text);
  if (!header) return { columns: [], rows: [] };
  const width = rows.reduce((max, row) => Math.max(max, row.length), header.length);
  const columns = Array.from({ length: width }, (_, index) => header[index]?.trim() || '欄位 ' + (index + 1));
  const normalizedRows = rows.map(row => columns.map((_, index) => row[index] ?? ''));
  const dateMatch = path.match(/(?:^|\D)(20\d{2})[-_]?(0[1-9]|1[0-2])[-_]?(0[1-9]|[12]\d|3[01])(?:\D|$)/);
  const day = dateMatch?.slice(1).join('-');
  const timestampIndex = columns.findIndex(label => /^(?:timestamp|datetime|date[ _-]?time|time|時間|日期時間)$/i.test(label));
  const timestamps = normalizedRows.map(row => parseTimestamp(row[timestampIndex], day));
  const numericColumns = columns.flatMap((label, index) => {
    const values = normalizedRows.map(row => row[index].trim()).filter(Boolean);
    return index !== timestampIndex && values.length && values.every(value => Number.isFinite(Number(value)))
      ? [{ index, label, key: 'csv-' + index }] : [];
  });
  const canChart = timestamps.length > 0 && timestamps.every(Number.isFinite) && numericColumns.length > 0;
  return { columns, rows: normalizedRows, timestamps, timestampIndex, numericColumns, canChart };
}
