import {waxText} from './WaxText'
import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowRight,Camera,Coins,Hexagon,Tag} from 'lucide-react'
import '@fontsource-variable/nunito'
import '@fontsource-variable/fredoka'
import './style.css'
import Catalogue from './Catalogue'

import {ru,basics as russianBasics} from './ru'
import {localize} from './english'
const englishBasics=localize(russianBasics)
const english=localize(ru)
type Copy={copy:typeof ru}
function initialLanguage(){
 try{return localStorage.getItem('waxlab.lang')!=='ru'}catch{return true}
}
const pages=Object.keys(ru.pages)
function Basics({en}:{en:boolean}){
 const basics=en?englishBasics:russianBasics
 return <article className="guide">
 {basics.map(({title,text,columns,rows,star},index)=>
  <details key={index}>
   <summary>{star&&<span className="text-green-400">☆ </span>}{waxText(title)}</summary>
   <div className="fold">
   {text?.map(line=><p key={line}>{waxText(line)}</p>)}
   {rows&&<table><thead><tr>{columns.map(col=><th key={col}>{col}</th>)}</tr></thead>
   <tbody>{rows.map(row=><tr key={row[0]}>{row.map((cell,i)=><td key={i}>{waxText(cell)}</td>)}</tr>)}</tbody></table>}
   </div>
  </details>)}
 </article>
}
function Home({copy}:Copy){
const cards=[
 {name:copy.cards[0],page:'Basics',Icon:Tag},
 {name:copy.cards[1],page:'Beequips',Icon:Hexagon},
 {name:copy.cards[2],page:'Values',Icon:Coins}
]
 return <>
 <section className="hero">
 <div><h1>{copy.heading[0]}<br/>{copy.heading[1]}</h1>
 <p>{copy.intro}</p>
 <div className="flex flex-wrap gap-3">
 <a className="btn primary" href="#Beequips">{copy.browse} <ArrowRight size={19}/></a>
 <a className="btn" href="#Analyzer"><Camera size={19}/> {copy.analyze}</a>
 </div></div>
 <img src="./scarf-bee.webp" width="1056" height="704" fetchPriority="high" alt={copy.illustration}/>
 </section>
 <h2>{copy.start}</h2>
 <div className="grid gap-4 md:grid-cols-3">{cards.map(({name,page,Icon})=>
 <a className="card" key={page} href={'#'+page}><Icon size={34}/>{name}<ArrowRight className="ml-auto" size={20}/></a>)}</div>
 </>
}
function Analyzer({copy}:Copy){
 const [file,setFile]=useState<File>()
 const [url,setUrl]=useState('')
 useEffect(()=>{
  function paste(e:ClipboardEvent){
   const image=e.clipboardData?.files[0]
   if(image?.type.startsWith('image/')) setFile(image)
  }
  window.addEventListener('paste',paste)
  return ()=>window.removeEventListener('paste',paste)
 },[])
 useEffect(()=>{
  if(!file){setUrl('');return}
  const link=URL.createObjectURL(file)
  setUrl(link)
  return ()=>URL.revokeObjectURL(link)
 },[file])
 return <><p>{copy.upload}</p>
 <label className="btn primary cursor-pointer">{copy.choose}<input className="sr-only" type="file" accept="image/*" onChange={e=>setFile(e.target.files?.[0])}/></label>
 {url&&<><img className="max-h-96 my-5" src={url} alt={copy.preview}/><button className="btn" onClick={()=>setFile(undefined)}>{copy.remove}</button></>}</>
}
function App(){
 const [en,setEn]=useState(initialLanguage)
 const copy=en?english:ru
 const label=(key:string)=>copy.pages[key as keyof typeof copy.pages]
 useEffect(()=>{
  const lang=en?'en':'ru'
  document.documentElement.lang=lang
  document.title='WaxLab · '+copy.heading.join(' ')
  try{localStorage.setItem('waxlab.lang',lang)}catch{/* Storage may be disabled in offline previews. */}
 },[en,copy])
 const [page,set]=useState(location.hash.slice(1))
 useEffect(()=>{
  function change(){set(location.hash.slice(1));window.scrollTo(0,0)}
  window.addEventListener('hashchange',change)
  return ()=>window.removeEventListener('hashchange',change)
 },[])
 const home=!pages.includes(page)
 return <><header><a href="#" className="brand"><img src="./wl.svg" width="48" height="48" alt=""/>WaxLab</a>
 <nav>{pages.map(p=><a key={p} aria-current={page===p?'page':undefined} href={'#'+p}>{label(p)}</a>)}</nav>
 <div className="languages" role="group" aria-label={en?'Language':'Язык'}>
  <button lang="ru" aria-label="Русский" aria-pressed={!en} onClick={()=>setEn(false)}>RU</button>
  <button lang="en" aria-label="English" aria-pressed={en} onClick={()=>setEn(true)}>ENG</button>
 </div></header>
 <main key={page}>{home?<Home copy={copy}/>:<section className="py-16"><a href="#">← WaxLab</a><h1 className="mt-6">{label(page)}</h1>
 {page==='Analyzer'?<Analyzer copy={copy}/>:page==='Basics'?<Basics en={en}/>:page==='Values'?<><p>{copy.prices}</p><a className="btn" href="https://bss-index.vercel.app/">{copy.visit}</a></>:<Catalogue en={en}/>}</section>}</main></>
}
createRoot(document.getElementById('root')!).render(<App/>)


