import {useState} from 'react'
import {Search} from 'lucide-react'
import {guides,type Guide} from './guides'

const slug=(name:string)=>name.toLowerCase().replaceAll(' ','-')
const icons:Record<string,string>=JSON.parse(document.getElementById('offline-icons')?.textContent||'{}')
function Entry({item}:{item:Guide}){
 const {name,star,steps,debug,note,advanced}=item
 return <details name="beequip">
  <summary>
   <img width="58" height="58" alt="" src={icons[slug(name)]||'./items/'+slug(name)+'.webp'}/>
   <span>{name} {star&&<span className="text-green-400">☆</span>}
   </span>
  </summary>
  {note&&<p className="tip">{note}</p>}
  {steps.map(([slot,...choices])=>
   <section key={slot} className="wax-step">
    <h3>{slot}</h3>
    <dl>{choices.map(([condition,action])=>
     <div key={condition}>
      <dt className={condition?'':'sr-only'}>{condition||slot}</dt>
      <dd data-wax={action}>{action}</dd>
     </div>
    )}</dl>
   </section>
  )}
  {star&&<p><span className="text-green-400">☆</span> <a href="#Basics">Когда можно рискнуть с Caustic Wax?</a></p>}
  {(debug||advanced)&&<details className="advanced">
   <summary>Для опытных игроков · Debug Wax</summary>
   {advanced&&<p>{advanced}</p>}
   {debug&&<>
   <h3>{debug.stat}</h3>
   <div className="overflow-x-auto">
    <table><thead><tr><th>{debug.rows[0][0].includes('★')?'Потенциал':'Стат'}</th>
     {debug.rows[0].slice(1).map((_,i)=><th key={i}>{i+2}-й</th>)}</tr></thead>
     <tbody>{debug.rows.map(row=><tr key={row[0]}>{row.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody>
    </table>
   </div>
   <p>Смотри столбец следующего воска. Если порог достигнут, Debug Wax в приоритете.</p>
   </>}
  </details>}
  <a className="source" href={'https://www.bsswiki.com/wiki/beequips/'+slug(name)} target="_blank" rel="noreferrer">Иконка · BSS Wiki ↗</a>
 </details>
}

export default function Catalogue(){
 const [query,search]=useState('')
 const [mode,setMode]=useState('Все')
 const list=guides.filter(g=>(mode==='Все'||(mode==='☆' ? g.star : g.debug))&&
  [g.name,g.note,g.advanced,g.debug?.stat,...g.steps.flat(2)].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 return <article className="guide catalogue">
  <div className="flex flex-wrap gap-2 items-center mb-5">
   <label className="flex items-center gap-2 rounded-full border border-white/25 px-4 py-3 grow min-w-0">
    <Search size={20}/><input type="search" className="w-full min-w-0" aria-label="Поиск биквипа" placeholder="Название или стат" value={query} onChange={e=>search(e.target.value)}/>
   </label>
   <select aria-label="Фильтр каталога" className="btn bg-[#192f28]" value={mode} onChange={e=>setMode(e.target.value)}>
    <option>Все</option><option value="☆">☆ Зелёная звезда</option><option value="Debug">С таблицей Debug</option>
   </select>
  </div>
  <div aria-live="polite" className="mb-4 text-sm text-green-100/70">Найдено {list.length} из {guides.length}</div>
  <p className="how">Выбери номер следующего воска. Найди своё условие и следуй подсказке под ним. Считай только успешные применения, когда в условии указаны успехи.</p>
  {list.map(item=><Entry key={item.name} item={item}/>)}
  {!list.length&&<button className="btn" onClick={()=>{search('');setMode('Все')}}>Сбросить поиск</button>}
 </article>
}
