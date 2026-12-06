import React from 'react';
import { TriangleAlert } from 'lucide-react';
import Status from '../../shared/Status.jsx';
import { alarmDefinition, severityLabels } from '../alarmModel.js';

export default function InformationPanel({ alarm, applyAlarm }) {
  const unread = alarm.posted && !alarm.acknowledged;
  const severity = severityLabels[alarm.severity];

  return <section className="panel">
    <div className="panel-title">
      <h2><TriangleAlert /> 當前警報</h2>
      <Status tone={unread ? alarm.severity === 'critical' ? 'red' : 'amber' : 'slate'}>{unread ? '1 則待確認' : '0 則待確認'}</Status>
    </div>
    {alarm.posted ? <div className={'alarm-body' + (alarm.recovered ? '' : ' ' + alarm.severity)}>
      <div className={'alarm-symbol ' + alarm.severity}><TriangleAlert size={20} aria-hidden="true" /></div>
      <div>
        <strong>{alarmDefinition.description}</strong>
        <p><span className="mono">{alarmDefinition.code}</span> · {severity} · {alarm.acknowledged ? '已確認' : '待確認'} · {alarm.recovered ? '壓力已恢復' : '條件持續'}</p>
      </div>
      <div className="alarm-actions">
        <button disabled={alarm.acknowledged} onClick={() => applyAlarm('acknowledge')}>確認{severity}</button>
        <button disabled={!alarm.acknowledged || !alarm.recovered} onClick={() => applyAlarm('clear')}>清除{severity}</button>
      </div>
    </div> : <p className="empty">目前無警報或警示。</p>}
  </section>;
}
