import { useEffect, useRef, useState } from 'react'
import {
  Activity, Binoculars, Check, ChevronDown, ChevronRight,
  ExternalLink, Files, Globe2, LayoutGrid, MapPin, Menu, RefreshCw, Search, X
} from 'lucide-react'
import { checkBackendHealth, getDashboardData } from './services/api'
import { pages, tools, species, currentPage, findPage } from './content'
import { Animal, Helix, Hero } from './Scenery'
import { Analysis, Review, Reports, DiversityPreview } from './Research'
import './App.css'

function Brand() {
  return <a href="#home" className="brand" aria-label="WildEdge home">
    <svg width="41" height="43" viewBox="0 0 42 44" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 39C8 25 31 29 36 4M5 39C28 38 15 9 36 4" strokeWidth="3.2"/>
        <path d="M8 29C2 7 26 11 36 4M13 38C37 36 34 19 36 4" strokeWidth="2.3"/>
        <path d="m10 31 7 6m-3-9 6 5m-1-7 4 3m-1-12 6 4m-4-9 7 5m-4-9 7 4" strokeWidth="1.8"/>
      </g>
    </svg>WildEdge
  </a>
}

function Dialog({ title, onClose, children, extra='' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el=ref.current
    el.showModal()
    el.querySelector('[data-initial]')?.focus()
    const prev=document.body.style.overflow
    document.body.style.overflow='hidden'
    return () => { el.close(); document.body.style.overflow=prev }
  },[])
  return <dialog ref={ref} aria-label={title} className={'popup '+extra}
    onCancel={onClose} onClick={e=>{if(e.target===ref.current)onClose()}}>
    <div className="dialog-content">
      <button className="round close" aria-label="Close" onClick={onClose}><X/></button>
      {children}
    </div>
  </dialog>
}

function Header({ view, openSearch, openMenu }) {
  const [drop,setDrop]=useState(false)
  const [solid,setSolid]=useState(window.scrollY>48)
  const menu=useRef(null)
  const activeTool=tools.some(t=>t.id===view)
  useEffect(()=>{
    const scroll=()=>setSolid(window.scrollY>48)
    const click=e=>{ if(!menu.current?.contains(e.target))setDrop(false) }
    const key=e=>{ if(e.key==='Escape' && menu.current?.contains(document.activeElement)){
      setDrop(false)
      menu.current.querySelector('button').focus()
    }}
    scroll()
    window.addEventListener('scroll',scroll,{passive:true})
    document.addEventListener('pointerdown',click)
    document.addEventListener('keydown',key)
    return ()=>{
      window.removeEventListener('scroll',scroll)
      document.removeEventListener('pointerdown',click)
      document.removeEventListener('keydown',key)
    }
  },[])
  const active=id=>view===id?'page':undefined
  return <header className={'main-head '+(solid||view!=='home'?'solid':'')}>
    <div className="wrap head-row">
      <Brand/>
      <nav aria-label="Main" className="primary-nav">
        <a href="#home" aria-current={active('home')}>Overview</a>
        <a href="#species" aria-current={active('species')}>Species</a>
        <div className="drop" ref={menu} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setDrop(false)}}>
          <button className={activeTool?'active':''} onClick={()=>setDrop(!drop)} aria-expanded={drop}>
            Research tools <ChevronDown size={16}/>
          </button>
          {drop && <div className="drop-list">
            {tools.map(({id,icon:Icon,label})=><a key={id} aria-current={active(id)} onClick={()=>setDrop(false)} href={'#'+id}>
              <Icon/>{label}</a>)}
          </div>}
        </div>
        <a href="#reports" aria-current={active('reports')}>Reports</a>
      </nav>
      <div className="head-end">
        <button className="search-trigger" title="Search (Ctrl + K)" aria-label="Search WildEdge" onClick={openSearch}><Search/></button>
        <a className="btn workspace-btn" aria-current={active('workspace')} href="#workspace"><LayoutGrid/>Workspace</a>
        <button className="mobile-trigger" onClick={openMenu} aria-label="Open navigation"><Menu/></button>
      </div>
    </div>
  </header>
}

function Finder({ showAnimal }) {
  const [query,setQuery]=useState('')
  const items = [
    ...species.map(animal=>({label:animal.name, hint:animal.latin,icon:Binoculars,animal})),
    ...pages
  ].filter(it=>[it.label,it.description,it.hint].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
  return <>
    <div className="search-field"><Search/><input type="search" data-initial aria-label="Search species and tools" value={query}
      placeholder="Search species and tools" onChange={e=>setQuery(e.target.value)}
      onKeyDown={e=>{
        if(e.key!=='Enter'||e.nativeEvent.isComposing||!items.length)return
        e.preventDefault()
        const first=items[0]
        if(first.animal)showAnimal(first.animal)
        else e.currentTarget.closest('.dialog-content').querySelector('.found a')?.click()
      }}/></div>
    <div className="found">{items.map(({label,icon:Icon,animal,id})=>{
      const inner=<><Icon/>{label}{animal&&<em>{animal.latin}</em>}<ChevronRight className="push"/></>
      return animal?<button key={label} onClick={()=>showAnimal(animal)}>{inner}</button>:<a key={id} href={'#'+id}>{inner}</a>
    })}{!items.length&&<p role="status">No results. Try a species name or “DNA”.</p>}</div>
  </>
}

function ToolLinks({ records={} }) {
  return <div className="tool-list">{tools.map(({label,description,icon:Icon,id})=>
    <a key={id} href={'#'+id}><Icon className="tool-mark" strokeWidth={1.45}/>
      <div><h3>{label}</h3><p>{description}</p></div>
      {records[id]&&<span className="done"><Check/>Completed</span>}
      <ChevronRight className="chev"/>
    </a>)}</div>
}

function SpeciesCards({ animals, showAnimal }) {
  return <div className="animal-grid">
    {animals.map(s=><button key={s.slug} className="animal-card" onClick={()=>showAnimal(s)}>
      <div className="portrait"><Animal animal={s}/><span>{s.status}</span></div>
      <div className="caption"><div><h3>{s.name}</h3><em>{s.latin}</em></div><span className="round"><ScanIcon/></span></div>
    </button>)}
  </div>
}

function ScanIcon(){
  return <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round">
    <path d="M3 8V4q0-1 1-1h4m8 0h4q1 0 1 1v4m0 8v4q0 1-1 1h-4m-8 0H4q-1 0-1-1v-4M8 12h8m-4-4v8"/>
  </svg>
}

function Profile({ animal:s }) {
  return <>
    <div className="wide-portrait"><Animal animal={s} eager/></div>
    <section className="profile-text">
      <div className="eyebrow">{s.status}</div>
      <h2>{s.name}</h2><em>{s.latin}</em>
      <p>{s.story}</p>
      <div className="facts"><div><MapPin/>{s.range}</div><div><Globe2/>{s.habitat}</div></div>
      <a href={s.url} className="source" target="_blank" rel="noreferrer">{s.source} species profile <ExternalLink size={14}/></a>
      {s.slug!=='elephant'&&<small>AI-generated wildlife illustration</small>}
      <div className="actions">{s.slug==='elephant'&&<a href="#habitat" className="btn dark">Test habitat conditions</a>}
        <a href="#species" className="btn border">All species</a></div>
    </section>
  </>
}

function Explore({showAnimal}) {
  const [term,setTerm]=useState('')
  const [status,setStatus]=useState('All')
  const list=species.filter(s=>(status==='All'||status===s.status)&&
    (s.name+' '+s.latin+' '+s.range).toLowerCase().includes(term.trim().toLowerCase()))
  return <>
    <div className="eyebrow">Field guide</div>
    <h1>Species explorer</h1>
    <div className="filters">
      <label className="input-search"><Search/><input type="search" placeholder="Search by name or region" aria-label="Find species" value={term} onChange={e=>setTerm(e.target.value)}/></label>
      <div className="choices">{['All','Endangered','Critically endangered'].map(k=>
        <button key={k} aria-pressed={status===k} onClick={()=>setStatus(k)}>{k}</button>)}</div>
    </div>
    <SpeciesCards animals={list} showAnimal={showAnimal}/>
    {!list.length&&<div className="empty-result" role="status">
      <p>No species match this search.</p><button className="btn dark" onClick={()=>{setTerm('');setStatus('All')}}>Clear filters</button>
    </div>}
  </>
}

function Home({showAnimal, ...scene}) {
  return <>
    <Hero showAnimal={showAnimal} {...scene}/>
    <section className="wrap tools-section" id="discover">
      <div className="section-title">
        <span className="eyebrow">The workspace</span>
        <h2>Research <em>tools</em></h2>
        <a className="text-link" href="#workspace"><LayoutGrid/>Open workspace</a>
        <Helix className="tools-helix"/>
      </div>
      <ToolLinks/>
    </section>
    <section className="wrap field">
      <div className="section-head">
        <div><span className="eyebrow">Field guide</span><h2>Featured <em>species</em></h2></div>
        <a href="#species" className="btn border"><Binoculars/>All species</a>
      </div>
      <SpeciesCards animals={species} showAnimal={showAnimal}/>
    </section>
  </>
}

function Workspace({connection, retry, records, notes}){
  const {state,info}=connection
  const count=Object.keys(records).length
  return <>
    <div className="eyebrow">WildEdge research</div><h1>Workspace</h1>
    <div className="studio">
      <section>
        <ToolLinks records={{...records,review:notes?.saved}}/>
        <a href="#reports" className="report-link"><Files/>
          {count||notes.saved?'View session report':'Research reports'}<ChevronRight className="push"/></a>
      </section>
      <div className="stack">
        <section className="paper">
          <h3 className="subhead"><Activity/>Python API</h3>
          <p className={'connect '+state} role="status"><i/>{state==='online'?'Connected':state==='checking'?'Connecting…':'Disconnected'}</p>
          {location.protocol==='file:'?<p>Offline preview. Run the project at localhost:5173 with the Python server to process data.</p>:info?<details><summary>{info.project} · {info.modules?.length} modules</summary>
            <ul>{info.modules?.map(m=><li key={m}>{m}</li>)}</ul></details>:
            <p>Start the existing Python server to run analyses. Species profiles and review notes are available offline.</p>}
          {location.protocol!=='file:'&&<button onClick={retry} disabled={state==='checking'} className="text-link"><RefreshCw size={17}/>Check connection</button>}
        </section>
        <DiversityPreview/>
      </div>
    </div>
  </>
}

export default function App() {
  const [view,setView] = useState(currentPage)
  const [modal,setModal] = useState(null)
  const [slide,setSlide]=useState(0)
  const [paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [connection,setConnection]=useState({state:'checking'})
  const [tick,setTick]=useState(0)
  const [records,setRecords]=useState({})
  const [notes,setNotes]=useState({ values:{}, saved:null })
  const [visited,setVisited]=useState([])
  const main=useRef(null)
  useEffect(()=>{
    const navigate=()=>{
      setModal(null)
      setView(currentPage())
      window.scrollTo(0,0)
      main.current?.focus({preventScroll:true})
    }
    const shortcuts=e=>{
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
        e.preventDefault()
        setModal('search')
      }
    }
    const same=e=>{
      const a=e.target.closest('a[href^="#"]')
      if(a&&a.hash===location.hash)navigate()
    }
    window.addEventListener('hashchange',navigate)
    window.addEventListener('keydown',shortcuts)
    document.addEventListener('click',same)
    return ()=>{
      window.removeEventListener('hashchange',navigate)
      window.removeEventListener('keydown',shortcuts)
      document.removeEventListener('click',same)
    }
  },[])
  useEffect(()=>{
    document.title=(view==='home'?'Conservation intelligence':findPage(view).label)+' | WildEdge'
    if(['genome','population','habitat'].includes(view)){
      setVisited(old=>old.includes(view)?old:[...old,view])
    }
    const els=[...document.querySelectorAll('.tool-list > a, .animal-card, .section-title, .section-head')]
    if(paused || !('IntersectionObserver' in window))return
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(e.isIntersecting){
          e.target.classList.add('arrived')
          observer.unobserve(e.target)
        }
      })
    },{threshold:.06})
    els.forEach(el=>observer.observe(el))
    return ()=>observer.disconnect()
  },[view,paused])
  useEffect(()=>{
    let active=true
    if(location.protocol==='file:'){
      setConnection({state:'offline'})
      return
    }
    setConnection({state:'checking'})
    checkBackendHealth().then(()=>getDashboardData())
      .then(info=>{if(active)setConnection({state:'online',info})})
      .catch(()=>{if(active)setConnection({state:'offline'})})
    return ()=>{active=false}
  },[tick])
  const close=()=>setModal(null)
  const retry=()=>setTick(n=>n+1)
  const showAnimal=animal=>setModal(animal)
  const record=(id,entry)=>{
    setRecords(prev=>({...prev,[id]:entry}))
    if(connection.state!=='online')retry()
  }
  return <div className={paused?'app paused':'app'}>
    <a className="skip" href="#content" onClick={e=>{e.preventDefault();main.current?.focus()}}>Skip to content</a>
    <Header view={view} openSearch={()=>setModal('search')} openMenu={()=>setModal('menu')}/>
    <main ref={main} tabIndex={-1} id="content">
      {view==='home'&&<Home {...{showAnimal,slide,setSlide,paused,setPaused}}/>}
      {['workspace','species','reports','review'].includes(view)&&<div className="inside wrap">
        <div key={view} className="page-lift">
          {view==='species'&&<Explore showAnimal={showAnimal}/>}
          {view==='workspace'&&<Workspace {...{connection,retry,records,notes}}/>}
          {view==='review'&&<Review {...{notes,setNotes}}/>}
          {view==='reports'&&<Reports {...{records,notes}}/>}
        </div>
      </div>}
      {visited.map(id=><div className="inside wrap analysis-view" key={id} hidden={id!==view}>
        <Analysis {...{id,record,connection,retry}}/>
      </div>)}
    </main>
    <footer><div className="wrap foot-row"><Brand/><span>Conservation intelligence</span>
      <a href="#species">Species</a><a href="#workspace">Workspace</a><a href="#reports">Reports</a>
    </div></footer>
    {modal==='menu'&&<Dialog title="Navigation" onClose={close} extra="mobile-menu">
      <div className="eyebrow">WildEdge</div>
      <div className="found">{pages.map(({id,label,icon:Icon})=><a key={id} href={'#'+id}><Icon/>{label}</a>)}</div>
    </Dialog>}
    {modal==='search'&&<Dialog title="Search" onClose={close} extra="finder"><Finder showAnimal={showAnimal}/></Dialog>}
    {modal?.slug&&<Dialog title={modal.name} onClose={close} extra="profile"><Profile animal={modal}/></Dialog>}
  </div>
}
