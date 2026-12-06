import React from 'react';

export default function Events({ events }) {
  return <div className="table-scroll"><table>
    <thead><tr><th scope="col">時間</th><th scope="col">事件</th><th scope="col">類型</th></tr></thead>
    <tbody>{events.map(([time, message, type], index) => <tr key={index}>
      <td className="mono">{time}</td><td>{message}</td><td><span className={'tag ' + (type === '警報' ? 'amber' : '')}>{type}</span></td>
    </tr>)}</tbody>
  </table></div>;
}
