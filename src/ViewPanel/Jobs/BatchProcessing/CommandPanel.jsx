import React from 'react';
import { commands } from '../../../equipmentModel.js';

export default function CommandPanel({ run, changeRun }) {
  return commands[run.state].map(([label, Icon, target]) =>
    <button key={label} className={target === 'ready' ? 'danger' : 'primary'} onClick={() => changeRun(label, target)}>
      <Icon size={18} />{label}
    </button>);
}
