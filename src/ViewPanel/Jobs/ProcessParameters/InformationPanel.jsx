import React from 'react';
import { metrics } from '../../../equipmentModel.js';

export default function InformationPanel({ readings }) {
  return <div className="metrics">{metrics.map(([label, , unit, Icon], index) => <div className="panel metric" key={label}>
      <div><span>{label}</span><i><Icon size={19} /></i></div><strong>{readings[index] ?? '—'} <small>{unit}</small></strong>
    </div>)}</div>;
}
