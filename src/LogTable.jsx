import React from 'react';

export default function LogTable({ columns, rows, empty }) {
  if (!rows.length) return <p className="empty">{empty}</p>;

  return <div className="table-scroll" tabIndex={0}><table className="log-table">
    <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
    <tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>
      {row.map((value, index) => <td key={columns[index]}>{value}</td>)}
    </tr>)}</tbody>
  </table></div>;
}
