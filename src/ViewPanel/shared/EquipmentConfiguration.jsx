import React from 'react';
import { Box, Cpu, Settings } from 'lucide-react';
import Status from './Status.jsx';

function EquipmentDiagram({ running }) {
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

export default function EquipmentConfiguration({ running }) {
  return <section className="panel">
    <div className="panel-title"><h2><Settings /> 設備配置</h2><span className="minor">模組狀態</span></div>
    <EquipmentDiagram running={running} />
  </section>;
}
