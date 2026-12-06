import React from 'react';
import { Database } from 'lucide-react';
import { metrics } from '../../../equipmentModel.js';
import ParameterHistory from './ParameterHistory.jsx';

export default function InformationPanel({ parameterLog, parameterOptions, setParameterOptions }) {
  return <section className="panel">
    <div className="panel-title"><h2><Database /> 機臺參數</h2></div>
    <ParameterHistory records={parameterLog} metrics={metrics}
      options={parameterOptions} setOptions={setParameterOptions} />
  </section>;
}
