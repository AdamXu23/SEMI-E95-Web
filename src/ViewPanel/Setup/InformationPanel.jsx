import React from 'react';
import { Settings } from 'lucide-react';

export default function InformationPanel({ secsConnected, gemMode, toggleSecs, changeGemMode, querySecs, leftHanded, setLeftHanded }) {
  return <section className="panel">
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
    </section>;
}
