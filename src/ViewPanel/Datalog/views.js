import SecsCommunicationInformation from './SecsCommunication/InformationPanel.jsx';
import SecsCommunicationCommands from './SecsCommunication/CommandPanel.jsx';
import EventLogInformation from './EventLog/InformationPanel.jsx';
import EventLogCommands from './EventLog/CommandPanel.jsx';
import MachineParametersInformation from './MachineParameters/InformationPanel.jsx';
import MachineParametersCommands from './MachineParameters/CommandPanel.jsx';

export default [
  { label: 'SECS 通訊', InformationPanel: SecsCommunicationInformation, CommandPanel: SecsCommunicationCommands },
  { label: '事件紀錄', InformationPanel: EventLogInformation, CommandPanel: EventLogCommands },
  { label: '機臺參數', InformationPanel: MachineParametersInformation, CommandPanel: MachineParametersCommands },
];
