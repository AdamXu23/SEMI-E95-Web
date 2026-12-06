import React, { useEffect, useRef, useState } from 'react';
import TitlePanel from './TitlePanel/TitlePanel.jsx';
import NavigationPanel from './NavigationPanel/NavigationPanel.jsx';
import ViewPanel from './ViewPanel/ViewPanel.jsx';
import { viewsByPage } from './ViewPanel/views.js';
import { alarmDefinition, applyAlarmAction, initialAlarm, severityLabels } from './ViewPanel/Alarms/alarmModel.js';
import { commands, getReadings, getTime, initialEvents, recipes, states } from './equipmentModel.js';

export default function App() {
  const [page, setPage] = useState('生產');
  const [selectedViews, setSelectedViews] = useState({});
  const pageViews = viewsByPage[page];
  const viewOptions = pageViews.length > 1 ? pageViews.map(({ label }) => label) : [];
  const panels = pageViews.find(({ label }) => label === selectedViews[page]) ?? pageViews[0];
  const view = panels.label;
  const viewKey = page + '/' + view;
  const [run, setRun] = useState({ state: 'running', progress: 68 });
  const [recipe, setRecipe] = useState(recipes[0]);
  const [{ alarm, events }, setActivity] = useState({ alarm: initialAlarm, events: initialEvents });
  const [secsConnected, setSecsConnected] = useState(false);
  const [gemMode, setGemMode] = useState(null);
  const [parameterOptions, setParameterOptions] = useState({ start: '', end: '', hidden: [] });
  const [secsLog, setSecsLog] = useState([]);
  const [parameterLog, setParameterLog] = useState([]);
  const [dialogs, setDialogs] = useState({});
  const [leftHanded, setLeftHanded] = useState(false);
  const returnFocus = useRef({});
  const pending = dialogs[viewKey];
  const busy = ['running', 'paused'].includes(run.state);
  const running = run.state === 'running';
  const readings = getReadings(run);
  const unreadSeverity = alarm.posted && !alarm.acknowledged ? alarm.severity : null;

  function record(message, type) {
    const time = getTime();
    setActivity(previous => ({ ...previous, events: [[time, message, type], ...previous.events].slice(0, 100) }));
  }

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setRun(previous => {
      if (previous.state !== 'running') return previous;
      const progress = previous.progress + 1;
      return { progress, state: progress >= 100 ? 'complete' : 'running' };
    }), 5000);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (run.state === 'complete') record('批次 LOT-2605-042 已完成', '生產');
  }, [run.state]);

  function open(title, message, apply, target) {
    returnFocus.current[viewKey] = document.activeElement;
    setDialogs(previous => ({ ...previous, [viewKey]: { title, message, apply, target } }));
  }

  function close() {
    setDialogs(previous => {
      const active = { ...previous };
      delete active[viewKey];
      return active;
    });
    requestAnimationFrame(() => {
      const trigger = returnFocus.current[viewKey];
      delete returnFocus.current[viewKey];
      if (trigger?.isConnected && !trigger.disabled) trigger.focus();
      else document.querySelector('.subnav-panel [aria-current], .navigation-panel [aria-current]')?.focus();
    });
  }

  function changeRun(label, target) {
    open(label + '批次', target === 'ready'
      ? '停止後，本批次的模擬進度將歸零。'
      : '在模擬機臺 PVD-03 執行「' + label + '」。', () => {
      setRun(previous => commands[previous.state].some(([, , next]) => next === target)
        ? { state: target, progress: target === 'ready' || previous.state === 'complete' ? 0 : previous.progress }
        : previous);
      record('批次操作：' + label, '生產');
    }, target);
  }

  useEffect(() => {
    const row = {
      timestamp: Date.now(), recipe, state: states[run.state], progress: run.progress,
      readings: getReadings(run),
    };
    setParameterLog(previous => [row, ...previous].slice(0, 100));
  }, [recipe, run]);

  function appendSecs(messages) {
    const time = getTime();
    setSecsLog(previous => [...messages.map(row => [time, ...row]).reverse(), ...previous].slice(0, 100));
  }

  function toggleSecs() {
    const connected = !secsConnected;
    setSecsConnected(connected);
    if (!connected) setGemMode(null);
    if (connected) appendSecs([
      ['主機 → 機臺', 'S1F13 W', '建立通訊請求'],
      ['機臺 → 主機', 'S1F14', 'COMMACK=0，PVD-03'],
    ]);
    record(connected ? '已啟動模擬 SECS 通訊' : '已中斷模擬 SECS 通訊', '通訊');
  }

  function changeGemMode(mode) {
    setGemMode(mode);
    record(mode ? 'GEM 已切換為 Online / ' + mode : 'GEM 已切換為 Offline', '通訊');
  }

  function querySecs() {
    appendSecs([
      ['主機 → 機臺', 'S1F3 W', '查詢機臺狀態與批次進度'],
      ['機臺 → 主機', 'S1F4', '狀態 ' + states[run.state] + '，進度 ' + run.progress + '%'],
    ]);
  }

  function applyAlarm(action, value) {
    const time = getTime();
    setActivity(previous => {
      const next = applyAlarmAction(previous.alarm, action, value, time);
      if (next === previous.alarm) return previous;
      const [, severity, event] = next.history[0];
      const message = alarmDefinition.code + ' · ' + severity + ' · ' + event;
      return { alarm: next, events: [[time, message, '警報'], ...previous.events].slice(0, 100) };
    });
  }

  function recoverAlarm() {
    applyAlarm('recover');
  }

  const commandAvailable = pending?.target === 'load-recipe' ? !busy
    : !pending?.target || commands[run.state].some(([, , target]) => target === pending.target);
  const message = !alarm.posted ? '目前無警報或警示'
    : alarm.recovered ? alarmDefinition.code + ' 壓力已恢復，待清除'
    : alarmDefinition.code + ' ' + severityLabels[alarm.severity] + ' · ' + alarmDefinition.description
      + (alarm.acknowledged ? ' · 已確認' : ' · 待確認');

  return <div className="hmi">
    <TitlePanel page={view} state={run.state} alarm={alarm} message={message} record={record}
      secsConnected={secsConnected} gemMode={gemMode} readings={readings} />
    <ViewPanel {...{
      page, view, viewKey, viewOptions, setSelectedViews, dialogs, pending, panels,
      leftHanded, setLeftHanded, run, running, busy, readings, recipe, setRecipe,
      alarm, applyAlarm, events, secsLog, parameterLog, parameterOptions, setParameterOptions,
      secsConnected, gemMode, toggleSecs, changeGemMode, querySecs,
      open, close, changeRun, recoverAlarm, commandAvailable, record,
    }} />
    <NavigationPanel page={page} setPage={setPage} dialogs={dialogs} unreadSeverity={unreadSeverity} ready={run.state === 'ready'} />
  </div>;
}
