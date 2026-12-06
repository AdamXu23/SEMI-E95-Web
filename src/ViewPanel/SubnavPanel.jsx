import React from 'react';

export default function SubnavPanel({ page, view, viewOptions, dialogs, onViewSelect }) {
  return <nav className="subnav-panel" aria-label="檢視次導覽">
    {viewOptions.map(label => {
      const hasDialog = !!dialogs[page + '/' + label];
      return <button key={label} type="button" aria-current={label === view ? 'page' : undefined}
        className={label === view || hasDialog ? 'processing' : undefined}
        onClick={() => onViewSelect(label)}>
        {label}{hasDialog && label !== view && <span className="sr-only">有未完成操作</span>}
      </button>;
    })}
  </nav>;
}
