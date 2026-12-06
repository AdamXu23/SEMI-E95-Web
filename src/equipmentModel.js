import { Activity, Cpu, Gauge, Pause, Play, Radio, Square } from 'lucide-react';

export const states = { running: '運轉中', paused: '已暫停', ready: '待機', complete: '已完成' };
export const recipes = ['PVD-TiN-300-V4', 'PVD-Al-300-V2', 'PVD-Cu-300-V3'];
export const commands = {
  running: [['暫停', Pause, 'paused'], ['停止', Square, 'ready']],
  paused: [['繼續', Play, 'running'], ['停止', Square, 'ready']],
  ready: [['開始', Play, 'running']],
  complete: [['開始', Play, 'running']],
};
export const metrics = [
  ['腔體壓力', '3.2', 'mTorr', Gauge], ['基板溫度', '245', '°C', Activity],
  ['濺鍍功率', '4.8', 'kW', Cpu], ['氬氣流量', '42', 'sccm', Radio],
];
export const getReadings = ({ state, progress }) => metrics.map(([, baseline], index) =>
  state === 'running'
    ? (Number(baseline) + Math.sin((progress - 68) * 0.43 + index * 1.2) * [0.16, 2.2, 0.12, 1.7][index]).toFixed(baseline.includes('.') ? 1 : 0)
    : null);
export const initialEvents = [
  ['14:32:08', 'ALM-012 氬氣供應壓力接近下限', '警報'],
  ['14:28:43', '批次 LOT-2605-042 開始處理', '生產'],
  ['14:27:56', '已載入配方 PVD-TiN-300-V4', '配方'],
  ['14:25:10', 'LP1 載具已就緒', '設備'],
];
export const timeFormat = new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
export const getTime = () => timeFormat.format(new Date());
