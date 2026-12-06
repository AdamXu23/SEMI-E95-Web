import React from 'react';
import { Database } from 'lucide-react';
import Events from '../../shared/Events.jsx';

export default function InformationPanel({ events }) {
  return <section className="panel">
    <div className="panel-title"><h2><Database /> 事件紀錄</h2></div>
    <Events events={events} />
  </section>;
}
