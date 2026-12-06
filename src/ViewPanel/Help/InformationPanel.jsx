import React from 'react';
import { CircleHelp } from 'lucide-react';

export default function InformationPanel() {
  return <section className="panel"><div className="panel-title"><h2><CircleHelp /> 操作說明</h2></div>
      <div className="help-body">
        <p>在生產功能區用次導覽切換檢視，並在批次處理檢視使用對側的命令執行操作。開啟確認對話框時，可切換至警報頁處理警示。返回後可接續原操作。</p>
        <p>警示使用黃色外框，處理中或未完成操作使用藍色外框，待載入使用綠色外框。</p>
        <p>在 Setup 可切換命令面板位置，並啟動模擬 SECS 通訊。</p>
      </div>
    </section>;
}
