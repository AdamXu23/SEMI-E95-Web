import React from 'react';
import { FileText } from 'lucide-react';
import { recipes } from '../../equipmentModel.js';
import Status from '../shared/Status.jsx';

export default function InformationPanel({ busy, recipe, open, setRecipe, record }) {
  return <section className="panel"><div className="panel-title"><h2><FileText /> 可用配方</h2></div>
      <div className="recipe-list">{busy && <p>請等候批次完成或停止批次後再切換配方。</p>}
        {recipes.map(item => <div key={item}><strong className="mono">{item}</strong>
          {item === recipe ? <Status tone="slate">目前配方</Status> : <button disabled={busy} onClick={() => open('載入配方', '將 ' + item + ' 設為下一批次使用的配方。', () => { setRecipe(item); record('已載入配方 ' + item, '配方'); }, 'load-recipe')}>載入配方</button>}
        </div>)}</div>
    </section>;
}
