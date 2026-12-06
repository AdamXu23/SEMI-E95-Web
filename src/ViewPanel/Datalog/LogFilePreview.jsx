import React, { useEffect, useMemo, useState } from 'react';
import LogTable from '../shared/LogTable.jsx';
import FilePagination from './FilePagination.jsx';
import ParameterHistory from './MachineParameters/ParameterHistory.jsx';
import { logFilePath, prepareCsv } from './logFiles.js';

const maxFileSize = 24 * 1024 * 1024;

function CsvPreview({ data }) {
  const [options, setOptions] = useState({ start: '', end: '', hidden: [] });
  const chart = useMemo(() => {
    if (!data.canChart) return null;
    const numeric = new Set(data.numericColumns.map(({ index }) => index));
    return {
      metrics: data.numericColumns.map(({ label, key }) => [label, null, '', null, key]),
      extraFields: data.columns.flatMap((label, index) => index === data.timestampIndex || numeric.has(index)
        ? [] : [{ key: 'csv-' + index, label, value: row => row.raw[index] }]),
      records: data.rows.map((row, index) => ({
        timestamp: data.timestamps[index],
        raw: row,
        readings: data.numericColumns.map(({ index: column }) => row[column].trim() || null),
      })),
    };
  }, [data]);

  if (chart) return <ParameterHistory {...chart} options={options} setOptions={setOptions} paginate />;
  return <FilePagination items={data.rows}>
    {rows => <LogTable columns={data.columns} rows={rows} empty="這個 CSV 沒有資料列。" />}
  </FilePagination>;
}

export default function LogFilePreview({ file, close }) {
  const [result, setResult] = useState(null);
  const current = result?.file === file ? result : null;

  useEffect(() => {
    let active = true;
    async function load() {
      if (file.size > maxFileSize) throw new Error('檔案超過 24 MiB，請選擇較小的日誌檔案。');
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le'
        : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : 'utf-8';
      const text = new TextDecoder(encoding, { fatal: true }).decode(buffer);
      const data = /\.csv$/i.test(file.name) ? prepareCsv(text, logFilePath(file)) : text.split(/\r\n|\n|\r/);
      if (active) setResult({ file, data, csv: !Array.isArray(data) });
    }
    load().catch(error => {
      const message = error instanceof TypeError ? '無法讀取檔案或辨識文字編碼。支援 UTF-8 與有 BOM 的 UTF-16。' : error.message;
      if (active) setResult({ file, error: message });
    });
    return () => { active = false; };
  }, [file]);

  return <section className="panel">
    <div className="panel-title log-file-heading">
      <h2 title={logFilePath(file)}>{file.name}</h2>
      <button type="button" onClick={close}>關閉預覽</button>
    </div>
    {!current ? <p className="empty" role="status">正在讀取日誌…</p>
      : current.error ? <p className="empty" role="alert">{current.error}</p>
      : current.csv ? <CsvPreview data={current.data} />
      : <FilePagination items={current.data}>{lines => <div className="log-file-body">
        <pre>{lines.join('\n') || '這個日誌沒有內容。'}</pre>
      </div>}</FilePagination>}
  </section>;
}
