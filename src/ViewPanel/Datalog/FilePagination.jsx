import React, { useState } from 'react';

const rowsPerPage = 150;

export default function FilePagination({ items, children }) {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(items.length / rowsPerPage));
  const current = Math.min(page, pageCount - 1);
  const offset = current * rowsPerPage;

  return <>
    {children(items.slice(offset, offset + rowsPerPage))}
    {pageCount > 1 && <div className="log-file-pagination">
      <button disabled={current === 0} onClick={() => setPage(current - 1)}>上一頁</button>
      <span aria-live="polite">{current + 1} / {pageCount} 頁</span>
      <button disabled={current === pageCount - 1} onClick={() => setPage(current + 1)}>下一頁</button>
    </div>}
  </>;
}
