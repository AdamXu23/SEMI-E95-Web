import React, { useId, useMemo, useState } from 'react';
import { createFileTree, logFilePath } from './logFiles.js';
import './LogFiles.css';

function Folder({ name, folder, selected, onSelect, expanded }) {
  const [open, setOpen] = useState(expanded);
  return <details open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary title={name}>{name}</summary>
    {open && <FileTree node={folder} selected={selected} onSelect={onSelect} />}
  </details>;
}

function FileTree({ node, selected, onSelect, expanded = false }) {
  return <ul className="log-file-tree">
    {[...node.folders].map(([name, folder]) => <li key={name}>
      <Folder name={name} folder={folder} selected={selected} onSelect={onSelect} expanded={expanded} />
    </li>)}
    {node.files.map(file => <li key={logFilePath(file)}>
      <button type="button" title={logFilePath(file)} aria-pressed={file === selected} onClick={() => onSelect(file)}>
        {file.name}
      </button>
    </li>)}
  </ul>;
}

export default function LogFilePanel({ logFiles, setLogFiles, selectedLogFile, setSelectedLogFile }) {
  const folderId = useId();
  const fileId = useId();
  const tree = useMemo(() => createFileTree(logFiles), [logFiles]);

  function choose(event) {
    const files = Array.from(event.target.files).filter(file => /\.(?:csv|log|txt)$/i.test(file.name));
    setLogFiles(files);
    setSelectedLogFile(null);
    event.target.value = '';
  }

  return <section aria-label="日誌檔案樹">
    <h2>日誌檔案</h2>
    <input id={folderId} className="sr-only" type="file" webkitdirectory="" multiple onChange={choose} />
    <label className="log-file-picker" htmlFor={folderId}>選取資料夾</label>
    <input id={fileId} className="sr-only" type="file" accept=".csv,.log,.txt" multiple onChange={choose} />
    <label className="log-file-picker" htmlFor={fileId}>選取檔案</label>
    {logFiles.length ? <FileTree node={tree} selected={selectedLogFile} onSelect={setSelectedLogFile} expanded />
      : <p className="log-tree-empty">尚無 Log 或 CSV。</p>}
  </section>;
}
