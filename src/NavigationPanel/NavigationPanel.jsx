import React from 'react';
import { Bell, Box, CircleHelp, Database, FileText, LayoutDashboard, Settings } from 'lucide-react';
import './NavigationPanel.css';

const pages = [
  ['生產', 'Jobs', Box], ['系統', 'System', LayoutDashboard],
  ['配方', 'Recipes', FileText], ['紀錄', 'Datalog', Database],
  ['設定', 'Setup', Settings], ['警報', 'Alarms', Bell], ['說明', 'Help', CircleHelp],
];

export default function NavigationPanel({ page, setPage, dialogs, unreadSeverity, ready }) {
  return <nav className="navigation-panel" aria-label="機臺功能">{pages.map(([label, english, Icon]) => {
      const hasDialog = Object.keys(dialogs).some(key => key.startsWith(label + '/'));
      const className = label === '警報' && unreadSeverity ? unreadSeverity
        : page === label || hasDialog ? 'processing'
        : label === '生產' && ready ? 'attention' : undefined;
      return <button key={label} className={className} aria-current={page === label ? 'page' : undefined} onClick={() => setPage(label)}>
        <Icon size={20} aria-hidden="true" /><span>{english}</span>
        {label === '警報' && unreadSeverity && <b aria-label="1 則待確認">1</b>}
        {label !== page && hasDialog && <span className="sr-only">有未完成操作</span>}
      </button>;
    })}</nav>;
}
