import {Fragment} from 'react'

const icons:Record<string,string>=JSON.parse(document.getElementById('offline-icons')?.textContent||'{}')
export function itemIcon(name:string){
 const key=name.toLowerCase().replaceAll(' ','-')
 return icons[key]||'./items/'+key+'.webp'
}

export function waxText(text:string){
 const parts=text.split(/(\b(?:Hard|Soft|Swirled|Caustic|Debug) Wax\b|\bTurpentine\b)/g)
 if(parts.length===1)return text
 return <span>{parts.map((word,i)=>i%2
  ? <span className="wax-name" key={i}><img alt="" src={itemIcon(word)}/>{word}</span>
  : <Fragment key={i}>{word}</Fragment>)}</span>
}
