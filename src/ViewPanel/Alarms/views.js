import CurrentInformation from './CurrentAlarms/InformationPanel.jsx';
import CurrentCommands from './CurrentAlarms/CommandPanel.jsx';
import HistoryInformation from './AlarmHistory/InformationPanel.jsx';
import HistoryCommands from './AlarmHistory/CommandPanel.jsx';
import ListInformation from './AlarmList/InformationPanel.jsx';
import ListCommands from './AlarmList/CommandPanel.jsx';

export default [
  { label: '當前警報', InformationPanel: CurrentInformation, CommandPanel: CurrentCommands },
  { label: '歷史警報', InformationPanel: HistoryInformation, CommandPanel: HistoryCommands },
  { label: '警報清單', InformationPanel: ListInformation, CommandPanel: ListCommands },
];
