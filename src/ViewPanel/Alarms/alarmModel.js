export const alarmDefinition = {
  code: 'ALM-012',
  description: '氬氣供應壓力接近下限',
};

export const severityLabels = { caution: '警示', critical: '警報' };

export const initialAlarm = {
  enabled: true,
  severity: 'caution',
  posted: true,
  acknowledged: false,
  recovered: false,
  history: [['14:32:08', '警示', '觸發', alarmDefinition.description]],
};

export function applyAlarmAction(alarm, action, value, time) {
  let next;
  let event;

  switch (action) {
    case 'acknowledge':
      if (!alarm.posted || alarm.acknowledged) return alarm;
      next = { ...alarm, acknowledged: true };
      event = '確認';
      break;
    case 'recover':
      if (alarm.recovered) return alarm;
      next = { ...alarm, recovered: true };
      event = '壓力恢復';
      break;
    case 'clear':
      if (!alarm.posted || !alarm.acknowledged || !alarm.recovered) return alarm;
      next = { ...alarm, posted: false };
      event = '清除';
      break;
    case 'enabled':
      if (alarm.enabled === value) return alarm;
      next = { ...alarm, enabled: value, posted: value && !alarm.recovered, acknowledged: false };
      event = next.posted ? '啟用並重新觸發' : value ? '啟用' : alarm.posted ? '停用並移出當前清單' : '停用';
      break;
    case 'severity':
      if (!severityLabels[value] || alarm.severity === value) return alarm;
      next = { ...alarm, severity: value, acknowledged: alarm.posted ? false : alarm.acknowledged };
      event = '嚴重度由' + severityLabels[alarm.severity] + '改為' + severityLabels[value];
      break;
    default:
      return alarm;
  }

  return {
    ...next,
    history: [[time, severityLabels[next.severity], event, alarmDefinition.description], ...alarm.history].slice(0, 100),
  };
}
