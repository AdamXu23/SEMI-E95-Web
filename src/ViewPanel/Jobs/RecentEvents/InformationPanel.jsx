import React from 'react';
import { Clock3 } from 'lucide-react';
import Events from '../../shared/Events.jsx';

export default function InformationPanel({ events }) {
  return <section className="panel"><div className="panel-title"><h2><Clock3 /> 最近事件</h2></div><Events events={events.slice(0, 4)} /></section>;
}
