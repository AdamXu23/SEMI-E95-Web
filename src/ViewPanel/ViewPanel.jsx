import React, { useEffect, useRef, useState } from 'react';
import { Info, TriangleAlert } from 'lucide-react';
import SubnavPanel from './SubnavPanel.jsx';
import LogFilePreview from './Datalog/LogFilePreview.jsx';
import './ViewPanel.css';

export default function ViewPanel({
  page, view, viewKey, viewOptions, setSelectedViews, dialogs, pending,
  leftHanded, close, commandAvailable, panels, ...panelProps
}) {
  const { InformationPanel, CommandPanel } = panels;
  const closeButton = useRef(null);
  const [logFiles, setLogFiles] = useState([]);
  const [selectedLogFile, setSelectedLogFile] = useState(null);
  useEffect(() => {
    if (pending) closeButton.current?.focus();
  }, [pending]);

  return <div className={'workspace' + (leftHanded ? ' left-handed' : '')}>
    <SubnavPanel page={page} view={view} viewOptions={viewOptions} dialogs={dialogs}
      onViewSelect={label => setSelectedViews(previous => ({ ...previous, [page]: label }))} />
    <div className="information-slot">
      <main key={viewKey} className="information" inert={!!pending} aria-label={view + '資訊'}>
        {page === '紀錄' && selectedLogFile
          ? <LogFilePreview key={selectedLogFile.name} file={selectedLogFile} close={() => setSelectedLogFile(null)} />
          : <InformationPanel {...panelProps} leftHanded={leftHanded} />}
      </main>
      {pending && <div className="dialog-layer" onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); close(); }
      }}>
        <section role="dialog" className="hmi-dialog" aria-labelledby="confirm-title" aria-describedby="dialog-message">
          <h2 id="confirm-title">{pending.title}</h2>
          <div className="dialog-message"><span>{pending.apply ? <TriangleAlert /> : <Info />}</span><p id="dialog-message">{pending.message}</p></div>
          {!commandAvailable && <p className="dialog-notice" role="status">批次狀態已變更，請關閉視窗並重新選擇操作。</p>}
          <div className="dialog-actions"><button ref={closeButton} onClick={close}>{pending.apply ? '取消' : '關閉'}</button>
            {pending.apply && <button className="primary" disabled={!commandAvailable} onClick={() => { pending.apply(); close(); }}>確定</button>}
          </div>
        </section>
      </div>}
    </div>
    <aside className="command-panel" aria-label="命令面板" inert={!!pending}>
      <CommandPanel {...panelProps} logFiles={logFiles} setLogFiles={setLogFiles}
        selectedLogFile={selectedLogFile} setSelectedLogFile={setSelectedLogFile} />
    </aside>
  </div>;
}
