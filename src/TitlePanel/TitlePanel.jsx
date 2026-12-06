import React, { useEffect, useRef, useState } from 'react';
import { Cpu, UserRound } from 'lucide-react';
import { metrics, states, timeFormat } from '../equipmentModel.js';
import { severityLabels } from '../ViewPanel/Alarms/alarmModel.js';
import './TitlePanel.css';

const dateFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei', dateStyle: 'short' });

export default function TitlePanel({ page, state, alarm, message, record, secsConnected, gemMode, readings }) {
  const [now, setNow] = useState(() => new Date());
  const [operator, setOperator] = useState(null);
  const accountDialog = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const severity = alarm.posted && !alarm.recovered ? alarm.severity : null;
  const lamp = severity === 'critical' ? 'red' : severity === 'caution' ? 'yellow' : state === 'running' ? 'green' : null;
  const towerStatus = severity ? severityLabels[severity] : states[state];

  return <>
    <header className="title-panel" aria-label="機臺標題面板">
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
          <button type="button" className="title-account" aria-haspopup="dialog" onClick={() => accountDialog.current.showModal()}>
            <UserRound size={17} aria-hidden="true" />{operator || '登入'}
          </button>
        </div>
        <div className="title-message">
          <span className="simulation">模擬模式</span>
          <span role="status" className={severity ? severity + '-text' : undefined}>{message}</span>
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
    </header>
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
  </>;
}
