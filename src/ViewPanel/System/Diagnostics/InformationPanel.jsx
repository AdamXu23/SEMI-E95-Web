import React from 'react';
import { ShieldCheck } from 'lucide-react';
import Status from '../../shared/Status.jsx';

export default function InformationPanel({ alarm, open, recoverAlarm }) {
  return <section className="panel"><div className="panel-title"><h2><ShieldCheck /> 模擬診斷</h2></div>
      <ul className="diagnostics"><li>前端模擬 <Status tone="slate">可用</Status></li><li>實體控制器 <Status tone="slate">未連接</Status></li><li>氬氣供應 <span className={alarm.recovered ? '' : 'caution-text'}>{alarm.recovered ? '正常' : '壓力偏低'}</span></li></ul>
      <div className="local-actions">
        <button onClick={() => open('氬氣供應診斷', '此數值為模擬資料。壓力恢復且當前項目已確認後，可在 Alarms 清除。')}>診斷說明</button>
        <button disabled={alarm.recovered} onClick={() => open('模擬壓力恢復', '將模擬壓力恢復至正常範圍。', recoverAlarm)}>模擬壓力恢復</button>
      </div>
    </section>;
}
