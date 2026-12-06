import BatchProcessingInformation from './BatchProcessing/InformationPanel.jsx';
import BatchProcessingCommands from './BatchProcessing/CommandPanel.jsx';
import ProcessParametersInformation from './ProcessParameters/InformationPanel.jsx';
import ProcessParametersCommands from './ProcessParameters/CommandPanel.jsx';
import RecentEventsInformation from './RecentEvents/InformationPanel.jsx';
import RecentEventsCommands from './RecentEvents/CommandPanel.jsx';

export default [
  { label: '批次處理', InformationPanel: BatchProcessingInformation, CommandPanel: BatchProcessingCommands },
  { label: '製程參數', InformationPanel: ProcessParametersInformation, CommandPanel: ProcessParametersCommands },
  { label: '近期事件', InformationPanel: RecentEventsInformation, CommandPanel: RecentEventsCommands },
];
