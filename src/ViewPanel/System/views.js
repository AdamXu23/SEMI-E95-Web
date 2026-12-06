import EquipmentConfigurationInformation from './EquipmentConfiguration/InformationPanel.jsx';
import EquipmentConfigurationCommands from './EquipmentConfiguration/CommandPanel.jsx';
import DiagnosticsInformation from './Diagnostics/InformationPanel.jsx';
import DiagnosticsCommands from './Diagnostics/CommandPanel.jsx';

export default [
  { label: '設備配置', InformationPanel: EquipmentConfigurationInformation, CommandPanel: EquipmentConfigurationCommands },
  { label: '模擬診斷', InformationPanel: DiagnosticsInformation, CommandPanel: DiagnosticsCommands },
];
