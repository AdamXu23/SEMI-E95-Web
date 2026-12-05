import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { UserRound, Activity, Bell, Box, CircleHelp, Clock3, Cpu, Database, FileText, Gauge, LayoutDashboard, Pause, Play, Radio, Settings, ShieldCheck, Square, TriangleAlert, Info } from 'lucide-react';
import LogTable from './LogTable.jsx';
import ParameterHistory from './ParameterHistory.jsx';
import './style.css';

const pages = [
  ['生產', 'Jobs', Box], ['系統', 'System', LayoutDashboard],
  ['配方', 'Recipes', FileText], ['紀錄', 'Datalog', Database],
  ['設定', 'Setup', Settings], ['警報', 'Alarms', Bell], ['說明', 'Help', CircleHelp],
];
const views = {
  生產: ['批次處理', '製程參數', '近期事件'],
  系統: ['設備配置', '模擬診斷'],
  紀錄: ['SECS 通訊', '事件紀錄', '機臺參數'],
};

const alarmText = '氬氣供應壓力接近下限';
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
const getReadings = ({ state, progress }) => metrics.map(([, baseline], index) =>
  state === 'running'
    ? (Number(baseline) + Math.sin((progress - 68) * 0.43 + index * 1.2) * [0.16, 2.2, 0.12, 1.7][index]).toFixed(baseline.includes('.') ? 1 : 0)
    : null);
const initialEvents = [
  ['14:32:08', 'ALM-012 氬氣供應壓力接近下限', '警報'],
  ['14:28:43', '批次 LOT-2605-042 開始處理', '生產'],
  ['14:27:56', '已載入配方 PVD-TiN-300-V4', '配方'],
  ['14:25:10', 'LP1 載具已就緒', '設備'],
];
const timeFormat = new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
const dateFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei', dateStyle: 'short' });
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
      <div className={running ? 'processing' : undefined}><span>製程腔體</span><b>PM A</b><Status tone="slate">{running ? '處理中' : '待命'}</Status></div>
      <div><span>製程腔體</span><b>PM B</b><Status tone="slate">待命</Status></div>
    </div>
    <div className="connect two" aria-hidden="true" />
    <div className="transfer"><Cpu size={18} /> 真空傳輸模組 <span className="mono">VTM</span></div>
    <div className="connect one" aria-hidden="true" />
    <div className="transfer efem"><Box size={18} /> 前端傳輸模組 <span className="mono">EFEM</span></div>
    <div className="connect two" aria-hidden="true" />
    <div className="ports"><div className="attention"><b>LP 1</b><span>載具已就緒</span></div><div><b>LP 2</b><span>無載具</span></div></div>
  </div>;
}


function TitlePanel({ page, now, state, alarm, message, operator, onAccount, secsConnected, gemMode, readings }) {
  const caution = !alarm.cleared && !alarm.recovered;
  const lamp = caution ? 'yellow' : state === 'running' ? 'green' : null;
  const towerStatus = caution ? '警示' : states[state];

  return <header className="title-panel" aria-label="機臺標題面板">
    <section className="title-host" aria-label="主機通訊狀態">
      <span className="title-label">主機通訊</span>
      <dl className="host-states">
        <div><dt>連線</dt><dd><i className={secsConnected ? 'connected' : undefined} aria-hidden="true" />{secsConnected ? '模擬連線' : '未連線'}</dd></div>
        <div><dt>GEM</dt><dd>{gemMode ? 'Online' : 'Offline'}</dd></div>
        <div><dt>控制</dt><dd>{gemMode ?? '—'}</dd></div>
      </dl>
    </section>
    <div className="title-center">
      <div className="title-row">
        <time className="title-time mono" dateTime={now.toISOString()} aria-label="台北日期與時間">
          <span>{dateFormat.format(now)}</span><span>{timeFormat.format(now)}</span>
        </time>
        <div className="title-machine" aria-label="機臺識別"><Cpu size={19} aria-hidden="true" /><strong className="mono">PVD-03</strong></div>
        <h1>{page}</h1>
        <button type="button" className="title-account" aria-haspopup="dialog" onClick={onAccount}>
          <UserRound size={17} aria-hidden="true" />{operator || '登入'}
        </button>
      </div>
      <div className="title-message">
        <span className="simulation">模擬模式</span>
        <span role="status" className={caution ? 'caution-text' : undefined}>{message}</span>
      </div>
    </div>
    <section className="title-critical" aria-label="關鍵參數">
      <span className="title-label">關鍵參數</span>
      {metrics.slice(0, 2).map(([label, , unit], index) => <div key={label}>
        <span>{label}</span><strong className="mono">{readings[index] ?? '—'} <small>{unit}</small></strong>
      </div>)}
    </section>
    <section className="title-tower" aria-label="燈塔狀態">
      <span className="title-label">燈塔</span>
      <div className="tower-lights" aria-hidden="true">{['red', 'yellow', 'green'].map(color =>
        <i key={color} className={'tower-light ' + color + (lamp === color ? ' lit' : '')} />
      )}</div>
      <strong>{towerStatus}</strong>
    </section>
  </header>;
}

function App() {
  const [page, setPage] = useState('生產');
  const [selectedViews, setSelectedViews] = useState({});
  const viewOptions = views[page] ?? [];
  const view = selectedViews[page] ?? viewOptions[0] ?? page;
  const viewKey = page + '/' + view;
  const [run, setRun] = useState({ state: 'running', progress: 68 });
  const [recipe, setRecipe] = useState(recipes[0]);
  const [alarm, setAlarm] = useState({ acknowledged: false, recovered: false, cleared: false });
  const [events, setEvents] = useState(initialEvents);
  const [secsConnected, setSecsConnected] = useState(false);
  const [gemMode, setGemMode] = useState(null);
  const [parameterOptions, setParameterOptions] = useState({ start: '', end: '', hidden: [] });
  const [secsLog, setSecsLog] = useState([]);
  const [parameterLog, setParameterLog] = useState([]);
  const [dialogs, setDialogs] = useState({});
  const [now, setNow] = useState(() => new Date());
  const [leftHanded, setLeftHanded] = useState(false);
  const closeButton = useRef(null);
  const returnFocus = useRef({});
  const [operator, setOperator] = useState(null);
  const accountDialog = useRef(null);
  const pending = dialogs[viewKey];
  const busy = ['running', 'paused'].includes(run.state);
  const running = run.state === 'running';
  const readings = getReadings(run);
  const unread = !alarm.acknowledged && !alarm.cleared;

  function record(message, type) {
    setEvents(old => [[getTime(), message, type], ...old].slice(0, 100));
  }

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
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
    if (pending) closeButton.current?.focus();
  }, [pending]);

  function open(title, message, apply, target) {
    returnFocus.current[viewKey] = document.activeElement;
    setDialogs(previous => ({ ...previous, [viewKey]: { title, message, apply, target } }));
  }

  function close() {
    setDialogs(previous => {
      const active = { ...previous };
      delete active[viewKey];
      return active;
    });
    requestAnimationFrame(() => {
      const trigger = returnFocus.current[viewKey];
      delete returnFocus.current[viewKey];
      if (trigger?.isConnected && !trigger.disabled) trigger.focus();
      else document.querySelector('.subnav-panel [aria-current], .navigation-panel [aria-current]')?.focus();
    });
  }

  function changeRun(label, target) {
    open(label + '批次', target === 'ready'
      ? '停止後，本批次的模擬進度將歸零。'
      : '在模擬機臺 PVD-03 執行「' + label + '」。', () => {
      setRun(previous => commands[previous.state].some(([, , next]) => next === target)
        ? { state: target, progress: target === 'ready' || previous.state === 'complete' ? 0 : previous.progress }
        : previous);
      record('批次操作：' + label, '生產');
    }, target);
  }

  useEffect(() => {
    const row = {
      timestamp: Date.now(), recipe, state: states[run.state], progress: run.progress,
      readings: getReadings(run),
    };
    setParameterLog(previous => [row, ...previous].slice(0, 100));
  }, [recipe, run]);

  function appendSecs(messages) {
    const time = getTime();
    setSecsLog(previous => [...messages.map(row => [time, ...row]).reverse(), ...previous].slice(0, 100));
  }

  function toggleSecs() {
    const connected = !secsConnected;
    setSecsConnected(connected);
    if (!connected) setGemMode(null);
    if (connected) appendSecs([
      ['主機 → 機臺', 'S1F13 W', '建立通訊請求'],
      ['機臺 → 主機', 'S1F14', 'COMMACK=0，PVD-03'],
    ]);
    record(connected ? '已啟動模擬 SECS 通訊' : '已中斷模擬 SECS 通訊', '通訊');
  }

  function changeGemMode(mode) {
    setGemMode(mode);
    record(mode ? 'GEM 已切換為 Online / ' + mode : 'GEM 已切換為 Offline', '通訊');
  }

  function querySecs() {
    appendSecs([
      ['主機 → 機臺', 'S1F3 W', '查詢機臺狀態與批次進度'],
      ['機臺 → 主機', 'S1F4', '狀態 ' + states[run.state] + '，進度 ' + run.progress + '%'],
    ]);
  }

  function recoverAlarm() {
    setAlarm(previous => ({ ...previous, recovered: true }));
    record('模擬氬氣供應壓力已恢復', '設備');
  }

  const commandAvailable = pending?.target === 'load-recipe' ? !busy
    : !pending?.target || commands[run.state].some(([, , target]) => target === pending.target);
  const message = alarm.cleared ? '目前無警報或警示'
    : alarm.recovered ? 'ALM-012 壓力已恢復，警示待清除'
    : 'ALM-012 ' + alarmText + (alarm.acknowledged ? ' · 已確認' : ' · 待確認');

  const production = <section className="panel production">
    <div className="panel-title"><h2><Box /> 批次處理</h2><Status tone="slate">{states[run.state]}</Status></div>
    <div className="production-body">
      <div className="lot"><small>目前批次</small><strong>LOT-2605-042</strong></div>
      <dl><div><dt>使用配方</dt><dd>{recipe}</dd></div><div><dt>載入端口</dt><dd>LP 1</dd></div></dl>
      <div className="progress-label"><span>製程進度</span><b>{run.progress}%</b></div>
      <progress className={running ? 'processing' : undefined} aria-label="製程進度" value={run.progress} max="100" />
      <p className="wafer">已處理晶圓 <strong>{Math.floor(run.progress / 4)} / 25</strong> 片</p>
    </div>
  </section>;

  const alarms = <section className="panel">
    <div className="panel-title"><h2><TriangleAlert /> 警報與警示</h2><Status tone={unread ? 'amber' : 'slate'}>{unread ? '1 則待確認' : '0 則待確認'}</Status></div>
    {alarm.cleared ? <p className="empty">目前無警報或警示。</p> : <div className={'alarm-body' + (alarm.recovered ? '' : ' caution')}>
      <div className="alarm-symbol"><TriangleAlert size={20} /></div>
      <div><strong>{alarmText}</strong><p><span className="mono">ALM-012</span> · 警示 · {alarm.acknowledged ? '已確認' : '待確認'} · {alarm.recovered ? '壓力已恢復' : '條件持續'}</p></div>
      <div className="alarm-actions">
        <button disabled={alarm.acknowledged} onClick={() => { setAlarm(old => ({ ...old, acknowledged: true })); record('已確認警示 ALM-012', '警報'); }}>確認警示</button>
        <button disabled={!alarm.acknowledged || !alarm.recovered} onClick={() => { setAlarm(old => ({ ...old, cleared: true })); record('已清除警示 ALM-012', '警報'); }}>清除警示</button>
      </div>
    </div>}
  </section>;

  const equipment = <section className="panel">
    <div className="panel-title"><h2><Settings /> 設備配置</h2><span className="minor">模組狀態</span></div>
    <Equipment running={running} />
  </section>;

  return <div className="hmi">
    <TitlePanel page={view} now={now} state={run.state} alarm={alarm} message={message}
      operator={operator} secsConnected={secsConnected} gemMode={gemMode} readings={readings} onAccount={() => accountDialog.current.showModal()} />

    <div className={'workspace' + (leftHanded ? ' left-handed' : '')}>
      <nav className="subnav-panel" aria-label="檢視次導覽">
        {viewOptions.map(label => {
          const hasDialog = !!dialogs[page + '/' + label];
          return <button key={label} type="button" aria-current={label === view ? 'page' : undefined}
            className={label === view || hasDialog ? 'processing' : undefined}
            onClick={() => setSelectedViews(previous => ({ ...previous, [page]: label }))}>
            {label}{hasDialog && label !== view && <span className="sr-only">有未完成操作</span>}
          </button>;
        })}
      </nav>
      <div className="information-slot">
        <main key={viewKey} className="information" inert={!!pending} aria-label={view + '資訊'}>
          {page === '生產' && view === '批次處理' && <div className="overview-grid">{production}{equipment}</div>}
          {page === '生產' && view === '製程參數' &&
            <div className="metrics">{metrics.map(([label, , unit, Icon], index) => <div className="panel metric" key={label}>
              <div><span>{label}</span><i><Icon size={19} /></i></div><strong>{readings[index] ?? '—'} <small>{unit}</small></strong>
            </div>)}</div>}
          {page === '生產' && view === '近期事件' &&
            <section className="panel"><div className="panel-title"><h2><Clock3 /> 最近事件</h2></div><Events events={events.slice(0, 4)} /></section>}
          {page === '系統' && view === '設備配置' && equipment}
          {page === '系統' && view === '模擬診斷' &&
            <section className="panel"><div className="panel-title"><h2><ShieldCheck /> 模擬診斷</h2></div>
              <ul className="diagnostics"><li>前端模擬 <Status tone="slate">可用</Status></li><li>實體控制器 <Status tone="slate">未連接</Status></li><li>氬氣供應 <span className={alarm.recovered ? '' : 'caution-text'}>{alarm.recovered ? '正常' : '壓力警示'}</span></li></ul>
              <div className="local-actions">
                <button onClick={() => open('氬氣供應診斷', '此數值為模擬資料。壓力恢復且警示已確認後，可在警報頁清除紀錄。')}>診斷說明</button>
                <button disabled={alarm.recovered} onClick={() => open('模擬壓力恢復', '將模擬壓力恢復至正常範圍。', recoverAlarm)}>模擬壓力恢復</button>
              </div>
            </section>}
          {page === '配方' && <section className="panel"><div className="panel-title"><h2><FileText /> 可用配方</h2></div>
            <div className="recipe-list">{busy && <p>請等候批次完成或停止批次後再切換配方。</p>}
              {recipes.map(item => <div key={item}><strong className="mono">{item}</strong>
                {item === recipe ? <Status tone="slate">目前配方</Status> : <button disabled={busy} onClick={() => open('載入配方', '將 ' + item + ' 設為下一批次使用的配方。', () => { setRecipe(item); record('已載入配方 ' + item, '配方'); }, 'load-recipe')}>載入配方</button>}
              </div>)}</div>
          </section>}
          {page === '紀錄' && <section className="panel">
            <div className="panel-title"><h2><Database /> {view}</h2></div>
            {view === 'SECS 通訊' && <LogTable columns={['時間', '方向', '訊息', '內容']} rows={secsLog}
              empty="目前無通訊紀錄。可在 Setup 啟動模擬 SECS 通訊並查詢狀態。" />}
            {view === '事件紀錄' && <Events events={events} />}
            {view === '機臺參數' && <ParameterHistory records={parameterLog} metrics={metrics}
              options={parameterOptions} setOptions={setParameterOptions} />}
          </section>}
          {page === '設定' && <section className="panel">
            <div className="panel-title"><h2><Settings /> 機臺設定</h2></div>
            <ul className="diagnostics">
              <li><span>模擬 SECS 通訊</span><button aria-pressed={secsConnected} onClick={toggleSecs}>{secsConnected ? '中斷模擬通訊' : '啟動模擬通訊'}</button></li>
              <li><span>GEM 狀態</span><button disabled={!secsConnected} onClick={() => changeGemMode(gemMode ? null : 'Local')}>{gemMode ? '切換 Offline' : '切換 Online'}</button></li>
              <li><span>GEM 控制模式</span><div className="gem-options">{['Local', 'Remote'].map(mode =>
                <button key={mode} disabled={!gemMode} aria-pressed={gemMode === mode} onClick={() => {
                  if (gemMode !== mode) changeGemMode(mode);
                }}>{mode}</button>)}</div></li>
              <li><span>機臺狀態查詢</span><button disabled={!gemMode} onClick={querySecs}>送出模擬查詢</button></li>
              <li><span>操作偏好</span><button aria-pressed={leftHanded} onClick={() => setLeftHanded(value => !value)}>左側命令面板</button></li>
            </ul>
          </section>}
          {page === '警報' && <>
            {alarms}
            <section className="panel"><div className="panel-title"><h2><Clock3 /> 警報事件</h2></div><Events events={events.filter(([, , type]) => type === '警報')} /></section>
          </>}
          {page === '說明' && <section className="panel"><div className="panel-title"><h2><CircleHelp /> 操作說明</h2></div>
            <div className="help-body">
              <p>在生產功能區用次導覽切換檢視，並在批次處理檢視使用對側的命令執行操作。開啟確認對話框時，可切換至警報頁處理警示。返回後可接續原操作。</p>
              <p>警示使用黃色外框，處理中或未完成操作使用藍色外框，待載入使用綠色外框。</p>
              <p>在 Setup 可切換命令面板位置，並啟動模擬 SECS 通訊。</p>
            </div>
          </section>}
        </main>
        {pending && <div className="dialog-layer" onKeyDown={event => {
          if (event.key === 'Escape') { event.preventDefault(); close(); }
        }}>
          <section role="dialog" className="hmi-dialog" aria-labelledby="confirm-title" aria-describedby="dialog-message">
            <h2 id="confirm-title">{pending.title}</h2>
            <div className="dialog-message"><span>{pending.apply ? <TriangleAlert /> : <Info />}</span><p id="dialog-message">{pending.message}</p></div>
            {!commandAvailable && <p className="dialog-notice" role="status">批次狀態已變更，請關閉視窗並重新選擇操作。</p>}
            <div className="dialog-actions"><button ref={closeButton} onClick={close}>{pending.apply ? '取消' : '關閉'}</button>
              {pending.apply && <button className="primary" disabled={!commandAvailable} onClick={() => { pending.apply(); close(); }}>確定</button>}
            </div>
          </section>
        </div>}
      </div>
      <aside className="command-panel" aria-label="命令面板" inert={!!pending}>
        {page === '生產' && view === '批次處理' && commands[run.state].map(([label, Icon, target]) =>
          <button key={label} className={target === 'ready' ? 'danger' : 'primary'} onClick={() => changeRun(label, target)}><Icon size={18} />{label}</button>)}
      </aside>
    </div>
    <nav className="navigation-panel" aria-label="機臺功能">{pages.map(([label, english, Icon]) => {
      const hasDialog = Object.keys(dialogs).some(key => key.startsWith(label + '/'));
      const className = label === '警報' && unread ? 'caution'
        : page === label || hasDialog ? 'processing'
        : label === '生產' && run.state === 'ready' ? 'attention' : undefined;
      return <button key={label} className={className} aria-current={page === label ? 'page' : undefined} onClick={() => setPage(label)}>
        <Icon size={20} aria-hidden="true" /><span>{english}</span>
        {label === '警報' && unread && <b aria-label="1 則待確認">1</b>}
        {label !== page && hasDialog && <span className="sr-only">有未完成操作</span>}
      </button>;
    })}</nav>
    <dialog ref={accountDialog} className="account-dialog hmi-dialog" aria-labelledby="account-title">
      <h2 id="account-title">{operator ? '登出' : '登入模擬操作員'}</h2>
      <p className="account-message">{operator ? '目前帳號 ' + operator : '使用示範帳號 OP-01 進入模擬操作階段。'}</p>
      <div className="dialog-actions">
        <button autoFocus onClick={() => accountDialog.current.close()}>取消</button>
        <button className="primary" onClick={() => {
          setOperator(operator ? null : 'OP-01');
          record(operator ? '模擬操作員 OP-01 已登出' : '模擬操作員 OP-01 已登入', '帳號');
          accountDialog.current.close();
        }}>{operator ? '登出' : '登入'}</button>
      </div>
    </dialog>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
