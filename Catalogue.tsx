import {useState} from 'react'
import {Search} from 'lucide-react'
import {guides,type Guide} from './guides'

const slug=(name:string)=>name.toLowerCase().replaceAll(' ','-')
import {itemIcon,waxText} from './WaxText'
import {localize} from './english'
const englishGuides=localize(guides)
function Entry({item,en}:{item:Guide,en:boolean}){
 const {name,star,steps,debug,note,advanced}=item
 return <details name="beequip">
  <summary>
   <img width="58" height="58" alt="" src={itemIcon(name)}/>
   <span>{name} {star&&<span className="text-green-400">☆</span>}
   </span>
  </summary>
  <div className="fold">
  {note&&<p className="tip">{waxText(note)}</p>}
  {steps.map(([slot,...choices])=>
   <section key={slot} className="wax-step">
    <h3>{waxText(slot)}</h3>
    <dl>{choices.map(([condition,action])=>
     <div key={condition}>
      <dt className={condition?'':'sr-only'}>{waxText(condition||slot)}</dt>
      <dd data-wax={action}>{waxText(action)}</dd>
     </div>
    )}</dl>
   </section>
  )}
  {star&&<p><span className="text-green-400">☆</span> <a href="#Basics">{waxText(en?'When is Caustic Wax worth the risk?':'Когда можно рискнуть с Caustic Wax?')}</a></p>}
  {(debug||advanced)&&<details className="advanced">
   <summary>{waxText(en?'When should I use Debug Wax?':'Когда использовать Debug Wax?')}</summary>
   <div className="fold">
   {advanced&&<p>{waxText(advanced)}</p>}
   {debug&&<>
   <h3>{debug.stat}</h3>
   <div className="overflow-x-auto">
    <table><thead><tr><th>{debug.rows[0][0].includes('★')?(en?'Potential':'Потенциал'):(en?'Stat':'Стат')}</th>
     {debug.rows[0].slice(1).map((_,i)=><th key={i}>{en?['2nd','3rd','4th','5th'][i]:(i+2)+'-й'}</th>)}</tr></thead>
     <tbody>{debug.rows.map(row=><tr key={row[0]}>{row.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody>
    </table>
   </div>
   <p>{waxText(en?'Check the column for your next wax. If you meet the threshold, prioritize Debug Wax.':'Смотри столбец следующего воска. Если порог достигнут, Debug Wax в приоритете.')}</p>
   </>}
   </div>
  </details>}
  <a className="source" href={'https://www.bsswiki.com/wiki/beequips/'+slug(name)} target="_blank" rel="noreferrer">{en?'Icon':'Иконка'} · BSS Wiki ↗</a>
  </div>
 </details>
}

export default function Catalogue({en}:{en:boolean}){
 const [query,search]=useState('')
 const [mode,setMode]=useState('all')
 const list=(en?englishGuides:guides).filter(g=>(mode==='all'||(mode==='☆' ? g.star : g.debug))&&
  [g.name,g.note,g.advanced,g.debug?.stat,...g.steps.flat(2)].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 return <article className="guide catalogue">
  <div className="flex flex-wrap gap-2 items-center mb-5">
   <label className="flex items-center gap-2 rounded-full border border-white/25 px-4 py-3 grow min-w-0">
    <Search size={20}/><input type="search" className="w-full min-w-0" aria-label={en?'Search Beequips':'Поиск биквипа'} placeholder={en?'Name or stat':'Название или стат'} value={query} onChange={e=>search(e.target.value)}/>
   </label>
   {['all','Debug Wax','☆'].map(key=>
    <button key={key} className={'btn '+(mode===key?'primary':'')} aria-pressed={mode===key}
     aria-label={key==='☆'?(en?'Green star':'Зелёная звезда'):undefined}
     onClick={()=>setMode(key)}>{key==='all'?(en?'All':'Все'):key}</button>)}
  </div>
  <div aria-live="polite" className="mb-4 text-sm text-green-100/70">{en?'Showing':'Найдено'} {list.length} {en?'of':'из'} {guides.length}</div>
  <p className="how">{en?'Find your next wax slot. Match your stats to a condition and follow the instruction below it. Only count successful waxes where specified.':'Выбери номер следующего воска. Найди своё условие и следуй подсказке под ним. Считай только успешные применения, когда в условии указаны успехи.'}</p>
  {list.map(item=><Entry key={item.name} item={item} en={en}/>)}
  {!list.length&&<button className="btn" onClick={()=>{search('');setMode('all')}}>{en?'Reset search':'Сбросить поиск'}</button>}
 </article>
}
