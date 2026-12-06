import React from 'react';
import { Box } from 'lucide-react';
import { states } from '../../../equipmentModel.js';
import Status from '../../shared/Status.jsx';
import EquipmentConfiguration from '../../shared/EquipmentConfiguration.jsx';

export default function InformationPanel({ run, running, recipe }) {
  return <div className="overview-grid">
    <section className="panel production">
      <div className="panel-title"><h2><Box /> 批次處理</h2><Status tone="slate">{states[run.state]}</Status></div>
      <div className="production-body">
        <div className="lot"><small>目前批次</small><strong>LOT-2605-042</strong></div>
        <dl><div><dt>使用配方</dt><dd>{recipe}</dd></div><div><dt>載入端口</dt><dd>LP 1</dd></div></dl>
        <div className="progress-label"><span>製程進度</span><b>{run.progress}%</b></div>
        <progress className={running ? 'processing' : undefined} aria-label="製程進度" value={run.progress} max="100" />
        <p className="wafer">已處理晶圓 <strong>{Math.floor(run.progress / 4)} / 25</strong> 片</p>
      </div>
    </section>
    <EquipmentConfiguration running={running} />
  </div>;
}
