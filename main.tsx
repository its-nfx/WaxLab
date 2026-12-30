import {waxText} from './WaxText'
import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowRight,Camera,Coins,Hexagon,Tag} from 'lucide-react'
import '@fontsource-variable/nunito'
import '@fontsource-variable/fredoka'
import './style.css'
import Catalogue from './Catalogue'

import {ru,basics} from './ru'
const pages=Object.keys(ru.pages)
const label=(key:string)=>ru.pages[key as keyof typeof ru.pages]
function Basics(){
 return <article className="guide">
 {basics.map(({title,text,columns,rows,star},index)=>
  <details key={title} open={index===0}>
   <summary>{star&&<span className="text-green-400">☆ </span>}{waxText(title)}</summary>
   {text?.map(line=><p key={line}>{waxText(line)}</p>)}
   {rows&&<table><thead><tr>{columns.map(col=><th key={col}>{col}</th>)}</tr></thead>
   <tbody>{rows.map(row=><tr key={row[0]}>{row.map((cell,i)=><td key={i}>{waxText(cell)}</td>)}</tr>)}</tbody></table>}
  </details>)}
 </article>
}
const cards=[
 {name:ru.cards[0],page:'Basics',Icon:Tag},
 {name:ru.cards[1],page:'Beequips',Icon:Hexagon},
 {name:ru.cards[2],page:'Values',Icon:Coins}
]
function Home(){
 return <>
 <section className="hero">
 <div><h1>{ru.heading[0]}<br/>{ru.heading[1]}</h1>
 <p>{ru.intro}</p>
 <div className="flex flex-wrap gap-3">
 <a className="btn primary" href="#Beequips">{ru.browse} <ArrowRight size={19}/></a>
 <a className="btn" href="#Analyzer"><Camera size={19}/> {ru.analyze}</a>
 </div></div>
 <img src="./scarf-bee.webp" alt={ru.illustration}/>
 </section>
 <h2>{ru.start}</h2>
 <div className="grid gap-4 md:grid-cols-3">{cards.map(({name,page,Icon})=>
 <a className="card" key={page} href={'#'+page}><Icon size={34}/>{name}<ArrowRight className="ml-auto" size={20}/></a>)}</div>
 </>
}
function Analyzer(){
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
 return <><p>{ru.upload}</p>
 <label className="btn primary cursor-pointer">{ru.choose}<input className="sr-only" type="file" accept="image/*" onChange={e=>setFile(e.target.files?.[0])}/></label>
 {url&&<><img className="max-h-96 my-5" src={url} alt={ru.preview}/><button className="btn" onClick={()=>setFile(undefined)}>{ru.remove}</button></>}</>
}
function App(){
 const [page,set]=useState(location.hash.slice(1))
 useEffect(()=>{
  function change(){set(location.hash.slice(1));window.scrollTo(0,0)}
  window.addEventListener('hashchange',change)
  return ()=>window.removeEventListener('hashchange',change)
 },[])
 const home=!pages.includes(page)
 return <><header><a href="#" className="brand"><img src="./wax.webp" width="48" alt=""/>WaxLab</a>
 <nav>{pages.map(p=><a key={p} aria-current={page===p?'page':undefined} href={'#'+p}>{label(p)}</a>)}</nav></header>
 <main>{home?<Home/>:<section className="py-16"><a href="#">← WaxLab</a><h1 className="mt-6">{label(page)}</h1>
 {page==='Analyzer'?<Analyzer/>:page==='Basics'?<Basics/>:page==='Values'?<><p>{ru.prices}</p><a className="btn" href="https://bss-index.vercel.app/">{ru.visit}</a></>:<Catalogue/>}</section>}</main></>
}
createRoot(document.getElementById('root')!).render(<App/>)


