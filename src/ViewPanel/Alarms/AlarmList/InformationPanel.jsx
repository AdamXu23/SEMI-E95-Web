import React from 'react';
import { Settings } from 'lucide-react';
import { alarmDefinition, severityLabels } from '../alarmModel.js';
import './AlarmList.css';

export default function InformationPanel({ alarm, applyAlarm }) {
  return <section className="panel">
    <div className="panel-title"><h2><Settings /> 警報清單</h2></div>
    <div className="alarm-settings">
      <fieldset>
        <legend><span className="mono">{alarmDefinition.code}</span> {alarmDefinition.description}</legend>
        <label className="alarm-enabled">
          <input type="checkbox" checked={alarm.enabled} onChange={event => applyAlarm('enabled', event.target.checked)} />
          啟用警報通知
        </label>
        <div className="alarm-severity"><label htmlFor="alarm-severity">嚴重度</label>
          <select id="alarm-severity" value={alarm.severity} onChange={event => applyAlarm('severity', event.target.value)}>
            {Object.entries(severityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </fieldset>
      <p>設定立即生效。停用會將項目移出當前清單，並保留歷史。已在當前清單的項目變更嚴重度後需重新確認。</p>
    </div>
  </section>;
}
