import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, Bell, Box, ChevronRight, CircleHelp, Clock3, Cpu, Database, FileText, Gauge, LayoutDashboard, Pause, Play, Radio, Settings, ShieldCheck, Square, TriangleAlert, UserRound, Wrench } from 'lucide-react';
import './style.css';

const pages = [
  ['總覽', LayoutDashboard], ['生產作業', Box], ['配方管理', FileText],
  ['警報管理', Bell], ['維護診斷', Wrench], ['事件紀錄', Clock3],
];
const states = { running: '運轉中', paused: '已暫停', ready: '待機', complete: '已完成' };
const recipes = ['PVD-TiN-300-V4', 'PVD-Al-300-V2', 'PVD-Cu-300-V3'];
const commands = {
  running: [['暫停', Pause, 'paused'], ['停止', Square, 'ready']],
  paused: [['繼續', Play, 'running'], ['停止', Square, 'ready']],
  ready: [['開始', Play, 'running']],
  complete: [['開始', Play, 'running']],
};
const metrics = [
  ['腔體壓力', '3.2', 'mTorr', Gauge], ['基板溫度', '245', '°C', Activity],
  ['濺鍍功率', '4.8', 'kW', Cpu], ['氬氣流量', '42', 'sccm', Radio],
];
const initialEvents = [
  ['14:32:08', 'ALM-012 氬氣供應壓力接近下限', '警報'],
  ['14:28:43', '批次 LOT-2605-042 開始處理', '生產'],
  ['14:27:56', '已載入配方 PVD-TiN-300-V4', '配方'],
  ['14:25:10', 'LP1 載具已就緒', '設備'],
];
const timeFormat = new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
const getTime = () => timeFormat.format(new Date());

function Status({ tone = 'teal', children }) {
  return <span className={'status ' + tone}><i />{children}</span>;
}

function Events({ events }) {
  return <div className="table-scroll"><table>
    <thead><tr><th scope="col">時間</th><th scope="col">事件</th><th scope="col">類型</th></tr></thead>
    <tbody>{events.map(([time, message, type], index) => <tr key={index}>
      <td className="mono">{time}</td><td>{message}</td><td><span className={'tag ' + (type === '警報' ? 'amber' : '')}>{type}</span></td>
    </tr>)}</tbody>
  </table></div>;
}

function Equipment({ running }) {
  return <div className="equipment">
    <div className="process">
      <div><span>製程腔體</span><b>PM A</b><Status tone={running ? 'teal' : 'slate'}>{running ? '處理中' : '待命'}</Status></div>
      <div><span>製程腔體</span><b>PM B</b><Status tone="slate">待命</Status></div>
    </div>
    <div className="connect two" aria-hidden="true" />
    <div className="transfer"><Cpu size={18} /> 真空傳輸模組 <span className="mono">VTM</span></div>
    <div className="connect one" aria-hidden="true" />
    <div className="transfer efem"><Box size={18} /> 前端傳輸模組 <span className="mono">EFEM</span></div>
    <div className="connect two" aria-hidden="true" />
    <div className="ports"><div><b>LP 1</b><span>載具已就緒</span></div><div><b>LP 2</b><span>無載具</span></div></div>
  </div>;
}

function App() {
  const [page, setPage] = useState('總覽');
  const [run, setRun] = useState({ state: 'running', progress: 68 });
  const [recipe, setRecipe] = useState(recipes[0]);
  const [ack, setAck] = useState(false);
  const [events, setEvents] = useState(initialEvents);
  const [pending, setPending] = useState(null);
  const [time, setTime] = useState(getTime);
  const dialog = useRef(null);
  const busy = ['running', 'paused'].includes(run.state);
  const running = run.state === 'running';

  function record(message, type) {
    setEvents(old => [[getTime(), message, type], ...old].slice(0, 100));
  }

  useEffect(() => {
    const timer = setInterval(() => setTime(getTime()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setRun(previous => {
      if (previous.state !== 'running') return previous;
      const progress = previous.progress + 1;
      return { progress, state: progress >= 100 ? 'complete' : 'running' };
    }), 5000);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (run.state === 'complete') record('批次 LOT-2605-042 已完成', '生產');
  }, [run.state]);

  useEffect(() => {
    if (pending) dialog.current.showModal();
  }, [pending]);

  function open(label, apply, target) {
    setPending({ label, apply, target });
  }

  function changeRun(label, target) {
    open(label, () => {
      setRun(previous => commands[previous.state].some(([, , next]) => next === target)
        ? { state: target, progress: target === 'ready' || previous.state === 'complete' ? 0 : previous.progress }
        : previous);
      record('批次操作：' + label, '生產');
    }, target);
  }

  const commandAvailable = !pending?.target || commands[run.state].some(([, , target]) => target === pending.target);

  const production = <section className="panel production">
    <div className="panel-title"><h2><Box /> 批次處理</h2><Status tone={running || run.state === 'complete' ? 'teal' : 'slate'}>{states[run.state]}</Status></div>
    <div className="production-body">
      <div className="lot"><small>目前批次</small><strong>LOT-2605-042</strong></div>
      <dl><div><dt>使用配方</dt><dd>{recipe}</dd></div><div><dt>載入端口</dt><dd>LP 1</dd></div></dl>
      <div className="progress-label"><span>製程進度</span><b>{run.progress}%</b></div>
      <progress aria-label="製程進度" value={run.progress} max="100" />
      <p className="wafer">已處理晶圓 <strong>{Math.floor(run.progress / 4)} / 25</strong> 片</p>
      <div className="actions">{commands[run.state].map(([label, Icon, target]) =>
        <button key={label} className={target === 'ready' ? 'danger' : 'primary'} onClick={() => changeRun(label, target)}><Icon size={17} />{label}</button>)}</div>
    </div>
  </section>;

  const alarms = <section className="panel">
    <div className="panel-title"><h2><TriangleAlert /> 機臺警報</h2><Status tone={ack ? 'slate' : 'amber'}>{ack ? '0 則待確認' : '1 則待確認'}</Status></div>
    <div className="alarm-body">
      <div className="alarm-symbol"><TriangleAlert size={20} /></div>
      <div><strong>氬氣供應壓力接近下限</strong><p><span className="mono">ALM-012</span> · 14:32:08 · 警告</p></div>
      <button disabled={ack} onClick={() => { setAck(true); record('已確認警報 ALM-012', '警報'); }}>{ack ? '已確認' : '確認警報'}</button>
    </div>
  </section>;

  return <>
    <header className="top">
      <div className="brand"><div className="logo"><Cpu size={23} /></div><div><strong>設備操作台</strong><small>EQUIPMENT CONTROL</small></div></div>
      <div className="top-data">
        <span className="tool-id">PVD-03</span><Status tone={running ? 'teal' : 'slate'}>{states[run.state]}</Status>
        <span className="mode"><Radio size={15} /> 模擬模式</span>
      </div>
      <div className="account"><Clock3 size={16} /><time className="mono">{time}</time><span className="avatar"><UserRound size={18} /></span><span>操作員</span></div>
    </header>
    <div className="layout">
      <aside>
        <div className="nav-label">機臺功能</div>
        <nav aria-label="機臺功能">{pages.map(([label, Icon]) =>
          <button key={label} aria-current={page === label ? 'page' : undefined} onClick={() => setPage(label)}><Icon size={19} /><span>{label}</span>{label === '警報管理' && !ack && <b>1</b>}</button>)}</nav>
        <div className="sidebar-foot"><CircleHelp size={16} /><div>操作介面參考<small>SEMI E95 · HMI</small></div></div>
      </aside>
      <main>
        <div className="breadcrumb">PVD-03 <ChevronRight size={14} /> <span>{page}</span></div>
        <div className="heading"><div><h1>{page === '總覽' ? '機臺總覽' : page}</h1><p>物理氣相沉積設備 <span>·</span> PVD-03</p></div><Status>模擬資料</Status></div>
        {page === '總覽' && <>
          <div className="metrics">{metrics.map(([label, value, unit, Icon]) => <div className="panel metric" key={label}>
            <div><span>{label}</span><i><Icon size={19} /></i></div><strong>{running ? value : '—'} <small>{unit}</small></strong>
          </div>)}</div>
          <div className="overview-grid">
            <section className="panel"><div className="panel-title"><h2><Settings /> 設備配置</h2><span className="minor">模組狀態</span></div><Equipment running={running} /></section>
            {production}
          </div>
          {alarms}
          <section className="panel"><div className="panel-title"><h2><Clock3 /> 最近事件</h2><button className="link" onClick={() => setPage('事件紀錄')}>查看全部 <ChevronRight size={16} /></button></div><Events events={events.slice(0, 4)} /></section>
        </>}
        {page === '生產作業' && production}
        {page === '警報管理' && alarms}
        {page === '事件紀錄' && <section className="panel"><div className="panel-title"><h2><Database /> 本次工作階段</h2></div><Events events={events} /></section>}
        {page === '維護診斷' && <div className="overview-grid">
          <section className="panel"><div className="panel-title"><h2><Settings /> 模組狀態</h2></div><Equipment running={running} /></section>
          <section className="panel"><div className="panel-title"><h2><ShieldCheck /> 模擬診斷</h2></div>
            <ul className="diagnostics"><li>前端模擬服務 <Status>可用</Status></li><li>實體控制器 <Status tone="slate">未連接</Status></li><li>氬氣供應 <Status tone="amber">壓力警告</Status></li></ul>
          </section></div>}
        {page === '配方管理' && <section className="panel"><div className="panel-title"><h2><FileText /> 可用配方</h2></div>
          <div className="recipe-list">{busy && <p>請等候批次完成或停止批次後再切換配方。</p>}
            {recipes.map(item => <div key={item}><strong className="mono">{item}</strong>
              {item === recipe ? <Status>目前配方</Status> : <button disabled={busy} onClick={() => open('載入 ' + item, () => { setRecipe(item); record('已載入配方 ' + item, '配方'); })}>載入配方</button>}
            </div>)}</div>
        </section>}
        <footer><span>設備操作台 · PVD-03</span><span>SEMI E95 參考原型 · UTC+08:00</span></footer>
      </main>
    </div>
    <dialog ref={dialog} onClose={() => setPending(null)} aria-labelledby="confirm-title">
      {pending && <><h2 id="confirm-title">確認操作</h2><p>在模擬機臺 PVD-03 執行「{pending.label}」。</p>
        {pending.label === '停止' && <p>停止後，本批次的模擬進度將歸零。</p>}
        {!commandAvailable && <p role="status">批次狀態已變更，請關閉視窗並重新選擇操作。</p>}
        <div className="actions"><button autoFocus onClick={() => dialog.current.close()}>取消</button>
          <button className="primary" disabled={!commandAvailable} onClick={() => { pending.apply(); dialog.current.close(); }}>確認</button></div></>}
    </dialog>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
