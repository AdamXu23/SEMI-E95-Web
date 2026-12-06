import React, { memo, useMemo } from 'react';
import LogTable from '../../shared/LogTable.jsx';
import FilePagination from '../FilePagination.jsx';
import './ParameterHistory.css';

const timeFormat = new Intl.DateTimeFormat('zh-TW', {
  timeZone: 'Asia/Taipei', hourCycle: 'h23',
  hour: '2-digit', minute: '2-digit', second: '2-digit',
});
const dateFormat = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Taipei', dateStyle: 'short', timeStyle: 'medium',
});
const metadata = [['recipe', '配方'], ['state', '狀態'], ['progress', '進度']];
const colors = ['#087e76', '#245fc5', '#925516', '#883999'];

const Trend = memo(function Trend({ rows, label, unit, index, first, last }) {
  const samples = rows.filter(row => row.readings[index] !== null);
  const caption = unit ? label + ' (' + unit + ')' : label;
  if (!samples.length) return <figure className="trend">
    <figcaption>{caption}</figcaption><p>此區間沒有量測值。</p>
  </figure>;

  const values = samples.map(row => Number(row.readings[index]));
  const low = values.reduce((min, value) => Math.min(min, value), Infinity);
  const high = values.reduce((max, value) => Math.max(max, value), -Infinity);
  const margin = (high - low) * 0.1 || Math.max(Math.abs(low) * 0.02, 0.1);
  const min = low - margin;
  const max = high + margin;
  const x = timestamp => last === first ? 199 : 53 + (timestamp - first) / (last - first) * 293;
  const y = value => 100 - (Number(value) - min) / (max - min) * 81;
  const color = colors[index % colors.length];
  const markerStep = Math.max(1, Math.ceil(samples.length / 120));
  let nextStartsSegment = true;
  const path = rows.map(({ timestamp, readings }) => {
    if (readings[index] === null) {
      nextStartsSegment = true;
      return '';
    }
    const command = nextStartsSegment ? 'M' : 'L';
    nextStartsSegment = false;
    return command + x(timestamp) + ',' + y(readings[index]);
  }).join(' ');

  return <figure className="trend">
    <figcaption>{caption}</figcaption>
    <svg viewBox="0 0 360 128" role="img" aria-label={label + '時間趨勢' + (unit ? '，單位 ' + unit : '')}>
      {[max, (min + max) / 2, min].map(value => <g key={value}>
        <line x1="53" y1={y(value)} x2="346" y2={y(value)} className="trend-gridline" />
        <text x="47" y={y(value) + 4} textAnchor="end">{Number(value.toFixed(2))}</text>
      </g>)}
      <path d={path} fill="none" stroke={color} strokeWidth="2" />
      {samples.filter((_, index) => index % markerStep === 0).map(({ timestamp, readings }, sampleIndex) => <circle key={sampleIndex}
        cx={x(timestamp)} cy={y(readings[index])} r="2.7" fill={color}>
        <title>{dateFormat.format(timestamp)} · {readings[index]} {unit}</title>
      </circle>)}
      <text x={first === last ? 199 : 53} y="120" textAnchor={first === last ? 'middle' : 'start'}>{timeFormat.format(first)}</text>
      {last !== first && <text x="346" y="120" textAnchor="end">{timeFormat.format(last)}</text>}
    </svg>
  </figure>;
});

export default function ParameterHistory({ records, metrics, options, setOptions, extraFields, paginate = false }) {
  const { start, end, hidden } = options;
  const startTime = start ? Date.parse(start + '+08:00') : -Infinity;
  const endTime = end ? Date.parse(end + '+08:00') + 999 : Infinity;
  const invalid = start && end && startTime > endTime;
  const filtered = useMemo(() => invalid ? [] : records.filter(({ timestamp }) => timestamp >= startTime && timestamp <= endTime),
    [records, invalid, startTime, endTime]);
  const sorted = useMemo(() => [...filtered].sort((a, b) => a.timestamp - b.timestamp), [filtered]);
  const measurementFields = metrics.map(([label, , unit, , key = label], index) => ({ label, key, unit, index }));
  const fields = [
    ...(extraFields ?? metadata.map(([key, label]) => ({ key, label, value: row => key === 'progress' ? row.progress + '%' : row[key] }))),
    ...measurementFields.map(({ label, key, unit, index }) => ({
      key, label: unit ? label + ' (' + unit + ')' : label, value: row => row.readings[index] ?? '—',
    })),
  ];
  const visible = fields.filter(({ key }) => !hidden.includes(key));
  const chartMetrics = measurementFields.filter(({ key }) => !hidden.includes(key));
  const empty = invalid ? '請先修正時間區間。' : '此時間區間沒有機臺參數紀錄。';

  function renderTable(rows) {
    return <LogTable columns={['時間', ...visible.map(({ label }) => label)]}
      rows={rows.map(row => [dateFormat.format(row.timestamp), ...visible.map(({ value }) => value(row))])}
      empty={empty} />;
  }

  function toggleField(key) {
    setOptions(previous => ({
      ...previous,
      hidden: previous.hidden.includes(key) ? previous.hidden.filter(item => item !== key) : [...previous.hidden, key],
    }));
  }

  return <div className="parameter-history">
    <div className="parameter-filters">
      <fieldset>
        <legend>時間區間（台北）</legend>
        <div className="interval-controls">
          <label>起始時間<input type="datetime-local" step="1" value={start} aria-invalid={!!invalid}
            onChange={event => setOptions({ ...options, start: event.target.value })} /></label>
          <label>結束時間<input type="datetime-local" step="1" value={end} aria-invalid={!!invalid}
            onChange={event => setOptions({ ...options, end: event.target.value })} /></label>
          <button type="button" disabled={!start && !end} onClick={() => setOptions({ ...options, start: '', end: '' })}>清除時間篩選</button>
        </div>
        {invalid && <p role="alert">起始時間必須早於或等於結束時間。</p>}
      </fieldset>
      <fieldset>
        <legend>顯示欄位</legend>
        <div className="field-options">{fields.map(({ key, label }) => <label key={key}>
          <input type="checkbox" checked={!hidden.includes(key)} onChange={() => toggleField(key)} />{label}
        </label>)}</div>
      </fieldset>
    </div>

    <section className="parameter-trends" aria-label="機臺參數趨勢">
      <h3>趨勢曲線</h3>
      {sorted.length && chartMetrics.length ? <div className="trend-grid">
        {chartMetrics.map(metric => <Trend key={metric.key} label={metric.label} unit={metric.unit} index={metric.index} rows={sorted}
          first={sorted[0].timestamp} last={sorted.at(-1).timestamp} />)}
      </div> : <p>{sorted.length ? '請選擇至少一個量測欄位。' : empty}</p>}
    </section>

    <section className="parameter-dataview" aria-label="機臺參數資料表">
      <div className="dataview-heading"><h3>Data View</h3><span>{filtered.length} 筆</span></div>
      {paginate ? <FilePagination key={start + '/' + end} items={filtered}>{renderTable}</FilePagination>
        : renderTable(filtered)}
    </section>
  </div>;
}
