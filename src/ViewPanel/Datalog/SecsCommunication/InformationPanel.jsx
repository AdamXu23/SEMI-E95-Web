import React from 'react';
import { Database } from 'lucide-react';
import LogTable from '../../shared/LogTable.jsx';

export default function InformationPanel({ secsLog }) {
  return <section className="panel">
    <div className="panel-title"><h2><Database /> SECS 通訊</h2></div>
    <LogTable columns={['時間', '方向', '訊息', '內容']} rows={secsLog}
      empty="目前無通訊紀錄。可在 Setup 啟動模擬 SECS 通訊並查詢狀態。" />
  </section>;
}
