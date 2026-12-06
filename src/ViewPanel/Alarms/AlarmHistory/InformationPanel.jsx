import React from 'react';
import { Clock3 } from 'lucide-react';
import LogTable from '../../shared/LogTable.jsx';
import { alarmDefinition } from '../alarmModel.js';

export default function InformationPanel({ alarm }) {
  return <section className="panel">
    <div className="panel-title"><h2><Clock3 /> 歷史警報</h2></div>
    <LogTable columns={['時間', '代碼', '嚴重度', '事件', '說明']}
      rows={alarm.history.map(([time, severity, event, description]) => [time, alarmDefinition.code, severity, event, description])}
      empty="目前無歷史警報。" />
  </section>;
}
