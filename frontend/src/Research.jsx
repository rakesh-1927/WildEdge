import { useRef, useState } from 'react'
import {
  Check, CircleAlert, CloudRain, Download, FileCheck2, Files, FileUp, Info, LayoutGrid, LoaderCircle,
  Mountain, Printer, RefreshCw, Save, ShieldCheck, Thermometer, X
} from 'lucide-react'
import { compareGenomes, analyzePopulation, predictHabitat } from './services/api'
import { findPage } from './content'
import { Helix } from './Scenery'

const climate=[
  {key:'annual_mean_temperature',label:'Annual mean temperature', unit:'°C', icon:Thermometer,min:-20,max:60,start:'23.5'},
  {key:'annual_precipitation',label:'Annual precipitation',unit:'mm',icon:CloudRain,min:0,max:15000,start:'1600'},
  {key:'elevation',label:'Elevation above sea level',unit:'m',icon:Mountain,min:-500,max:9000,start:'600'}
]
const intro={
  genome:['Comparative genomics','Upload two FASTA files to see where their DNA sequences match and where they differ.'],
  population:['Population genetics','Measure genetic diversity across aligned samples in a single FASTA file.'],
  habitat:['Asian elephant','Test how closely local conditions resemble those in the elephant occurrence records used to train the model.']
}
const action={genome:'Compare genomes',population:'Analyse population diversity',habitat:'Run habitat model'}
const accepted='.fasta,.fa,.fna,.fas,.txt'
const initialValues=Object.fromEntries(climate.map(c=>[c.key,c.start]))
const stamp=date=>new Date(date).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})

export function DiversityPreview() {
  const [active, setActive] = useState(5)
  const values = [0.42, 0.44, 0.47, 0.49, 0.52, 0.55]
  const points = values.map((value, i) => [36 + i * 51, 134 - (value - 0.35) * 460])
  return <section className="paper">
    <div className="eyebrow">Illustrative data</div>
    <h3>Diversity over time</h3>
    <p>Example trend across 50 generations. This chart uses sample values.</p>
    <div className="trend">
      <svg viewBox="0 0 310 165" aria-label="Illustrative diversity by generation" role="group">
        <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#77a462" stopOpacity=".45"/>
          <stop offset="1" stopColor="#bbd387" stopOpacity=".04"/>
        </linearGradient></defs>
        {[.4,.5,.6].map(v => <g key={v} transform={'translate(0 '+(134-(v-.35)*460)+')'}>
          <path d="M36 0 H291" stroke="#dce4da" strokeDasharray="4 4"/>
          <text y="4">{v}</text>
        </g>)}
        <polygon fill="url(#area)" points={'36,134 '+points.join(' ')+' 291,134'}/>
        <polyline stroke="#2b6b48" strokeWidth="2" strokeLinejoin="round" fill="none" points={points.join(' ')}/>
        {points.map(([x,y],i) => <g key={i} tabIndex="0" role="button"
          aria-label={'Generation '+(i*10)+', diversity '+values[i]} aria-pressed={i===active}
          onFocus={()=>setActive(i)} onPointerEnter={()=>setActive(i)} onClick={()=>setActive(i)}
          onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setActive(i)}}}>
          <rect x={x-17} y="10" height="150" width="34" fill="transparent"/>
          <circle cx={x} cy={y} r={active===i?6:3.75} fill={active===i?'#ceef96':'#fff'} stroke="#24603e" strokeWidth="2"/>
          <text x={x} y="153" textAnchor="middle">{i*10}</text>
        </g>)}
      </svg>
      <div>Generation {active*10}<strong>{values[active]}</strong></div>
    </div>
  </section>
}

function FileBox({label,file,change,busy}) {
  const input=useRef(null)
  const [drag,setDrag]=useState(false)
  return <div className={'file-box '+(file?'chosen ':'')+(drag?'dragged':'')}
    onDragOver={e=>{e.preventDefault();if(!busy)setDrag(true)}} onDragLeave={()=>setDrag(false)}
    onDrop={e=>{e.preventDefault();setDrag(false);if(!busy&&e.dataTransfer.files.length)change(e.dataTransfer.files[0])}}>
    <input ref={input} hidden aria-label={label} type="file" accept={accepted} disabled={busy}
      onChange={e=>{if(e.target.files.length)change(e.target.files[0]);e.target.value=''}}/>
    <button className="pick-file" type="button" disabled={busy} onClick={()=>input.current.click()}>
      {file?<FileCheck2/>:<FileUp/>}
      <strong>{label}</strong>
      {file?<><span>{file.name}</span><small>{(file.size/1024).toFixed(1)} KB · Replace file</small></>:
        <span><u>Choose file</u> or drop it here</span>}
    </button>
    {file&&<button type="button" className="remove" aria-label={'Remove '+label} disabled={busy} onClick={()=>change(null)}><X size={18}/></button>}
  </div>
}

function Connection({connection,retry}){
  const standalone=location.protocol==='file:'
  if(connection.state==='online')return <span className="connect online"><i/>API connected</span>
  if(connection.state==='checking')return <span className="connect checking"><i/>Connecting…</span>
  return <div className="offline"><div className="connect offline"><i/>{standalone?'Offline preview':'API disconnected'}</div>
    <p>{standalone?'Run the project on localhost:5173 with the Python server to process data.':'Start the existing Python server on port 8000 to run analyses.'}</p>
    {!standalone&&<button className="text-link" onClick={retry}><RefreshCw/>Retry connection</button>}
  </div>
}

export function Analysis({id,connection,retry,record}){
  const [files,setFiles]=useState([null,null])
  const [values,setValues]=useState(initialValues)
  const [result,setResult]=useState(null)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const output=useRef(null)
  const habitat=id==='habitat', genome=id==='genome'
  const count=genome?2:1
  const Icon=findPage(id).icon
  function clear(){setError('');setResult(null)}
  async function submit(e){
    e.preventDefault()
    if(busy)return
    clear()
    const selected=files.slice(0,count)
    if(!habitat){
      if(selected.some(f=>!f))return setError(genome?'Select both FASTA files first.':'Select a multi-sample FASTA file first.')
      if(selected.some(f=>!f.size))return setError('An empty file was selected. Choose a file containing sequence data.')
      if(selected.some(f=>f.size>1048576))return setError('Each file must be 1 MB or smaller.')
      if(selected.some(f=>!/[.](fasta|fa|fna|fas|txt)$/i.test(f.name)))return setError('Use a FASTA file with one of the listed extensions.')
    }
    if(location.protocol==='file:')return setError('This preview cannot run analyses. Open the project at http://localhost:5173 with the Python server running.')
    setBusy(true)
    const environment=Object.fromEntries(climate.map(c=>[c.key,Number(values[c.key])]))
    try{
      const data=await (habitat?predictHabitat(environment):genome?compareGenomes(...selected):analyzePopulation(files[0]))
      if(!data || (habitat?data.model_score==null:genome?!data.alignment:!data.population_summary))throw Error('The server returned an incomplete result. Check the Python service.')
      const entry={data,at:new Date().toISOString(),inputs:habitat?environment:selected.map(f=>f.name)}
      setResult(entry)
      record(id,entry)
      requestAnimationFrame(()=>{
        if(output.current?.getClientRects().length)output.current.scrollIntoView({block:'start'})
      })
    }catch(err){
      if(err instanceof TypeError){
        setError('Could not reach the analysis server. Check that it is running on port 8000 and try again.')
        retry()
      }else setError(err.message?.includes('[object Object]')?'The server could not validate these inputs. Check the displayed limits.':err.message||'This analysis could not be completed.')
    }finally{setBusy(false)}
  }
  return <div className="page-lift">
    <a className="eyebrow workspace-back" href="#workspace"><LayoutGrid/>{intro[id][0]}</a>
    <h1>{findPage(id).label}</h1>
    <p className="lead">{intro[id][1]}</p>
    <div className="studio">
      <form className="paper entry" onSubmit={submit}>
        <h2 className="subhead"><Icon/>{habitat?'Environmental conditions':genome?'Sequence files':'Population file'}</h2>
        {habitat?<div className="climate">{climate.map(({key,label,icon:Mark,unit,min,max})=>
          <label key={key}><span><Mark/>{label}</span><div className="number"><input type="number" required step="any" min={min} max={max} disabled={busy}
            value={values[key]} onChange={e=>{clear();setValues({...values,[key]:e.target.value})}}/>{unit}</div></label>)}</div>:
          <div className={'uploads '+(genome?'two':'')}>
            {Array.from({length:count},(_,i)=><FileBox key={i} label={genome?'Sequence '+(i+1):'Population FASTA'} file={files[i]} busy={busy}
              change={file=>{clear();setFiles(files.map((f,j)=>i===j?file:f))}}/>)}
          </div>}
        {!habitat&&<small className="formats">.fasta, .fa, .fna, .fas or .txt · Up to 1 MB per file</small>}
        {error&&<div className="error" role="alert"><CircleAlert/>{error}</div>}
        <div className="actions">
          <button className="btn dark" disabled={busy}>{busy?<><LoaderCircle className="spin"/>Processing…</>:<><Icon/>{action[id]}</>}</button>
          <button type="button" className="reset" onClick={()=>{clear();setValues(initialValues);setFiles([null,null])}} disabled={busy}>Reset</button>
        </div>
      </form>
      <aside className="paper context">
        <div className="eyebrow">{habitat?'Model guide':'File guide'}</div>
        {habitat?<><h3>Random Forest</h3><p>The model compares these values with occurrence records and sampled background locations. Its score cannot confirm that elephants live at a site.</p></>:
          <><h3>{genome?'Two FASTA records':'Aligned samples'}</h3><p>{genome?'Select one sequence per file. The server compares the two sequences across their full lengths.':'Include 2 to 100 sequences of equal length in one file. The server excludes positions with ambiguous bases.'}</p>
            <p>Use UTF-8 text and up to 10,000 bases per sequence.</p></>}
        <Connection connection={connection} retry={retry}/>
      </aside>
    </div>
    <div ref={output} className="result-anchor" aria-live="polite">{result&&<Output id={id} entry={result}/>}</div>
  </div>
}

function Metrics({items}){
  return <dl className="metrics">{items.map(([label,value])=>
    <div key={label}><dt>{label}</dt><dd>{value??'—'}</dd></div>)}</dl>
}
function Distribution({data}){
  const summary=data.population_summary, diversity=data.diversity_statistics||{}
  return <>
    <Metrics items={[
      ['Total samples',summary.total_samples],['Sequence length',summary.sequence_length],
      ['Comparable sites',summary.comparable_sites],['Ambiguous sites excluded',summary.excluded_sites_with_ambiguous_bases],
      ['Variable sites',summary.variable_sites],['Unique haplotypes',summary.unique_haplotypes],
      ['Mean pairwise differences',diversity.average_pairwise_differences],['Nucleotide diversity (π)',diversity.nucleotide_diversity]
    ]}/>
    <details open><summary>Haplotype distribution</summary><div className="table-stack">
      {data.haplotype_distribution?.map(row=><div key={row.haplotype_id} className="table-line">
        <div><b>{row.haplotype_id}</b><p>{row.sample_ids?.join(', ')}</p></div>
        <span>{row.sample_count} {row.sample_count===1?'sample':'samples'}</span></div>)}
    </div></details>
    <details><summary>Variable positions</summary><p className="table-stack">{data.variable_positions?.join(', ')||'No variable positions found.'}</p></details>
    <details><summary>Pairwise comparisons</summary><div className="table-stack">
      {data.pairwise_comparisons?.map((row,i)=><div className="table-line" key={i}><span>{row.sample_1} vs {row.sample_2}</span>
        <b>{row.differences} {row.differences===1?'difference':'differences'}</b></div>)}
    </div></details>
  </>
}
function Output({id,entry,report=false}){
  const {data,at,inputs}=entry
  const a=data.alignment
  const habitat=id==='habitat'
  return <section className="paper results">
    <div className="eyebrow">{habitat?'Model output':'Computed result'} · {stamp(at)}</div>
    <h2>{findPage(id).label}</h2>
    <p>{habitat?climate.map(c=>c.label+' '+inputs[c.key]+' '+c.unit).join(' · '):inputs.join(' · ')}</p>
    {id==='genome'?<>
      <div className="focus-value"><strong>{a.identity_percentage}%</strong> Sequence identity</div>
      <div className="percentage"><i style={{width:a.identity_percentage+'%'}}/></div>
      <p>{data.analysis}</p>
      <Metrics items={[['Matches',a.matches],['Mismatches',a.mismatches],['Gaps',a.gaps],['Alignment score',a.score],['Alignment length',a.length]]}/>
      {[data.sequence_1,data.sequence_2].map((s,i)=><div className="table-line" key={i}><span>Sequence {i+1} · {s?.id}</span><b>{s?.length} bases</b></div>)}
    </>:habitat?<>
      <h3>{data.species}</h3><p>{data.classification}</p>
      <Metrics items={[[ 'Predicted class',data.predicted_class],['Model score',data.model_score+'%'],['Model',data.model]]}/>
    </>:<><p>{data.analysis}</p><Distribution data={data}/></>}
    {data.method&&<p><b>Method</b> · {data.method}</p>}
    <div className="limitation"><Info size={21}/><div><strong>Scientific limitation</strong><p>{data.note||data.scientific_note}</p></div></div>
    {!report&&<a className="text-link" href="#reports"><Files/>View session report</a>}
  </section>
}

const fields=[
  ['source','Evidence source','Publication, dataset or benchmark reference'],
  ['observations','Findings','What did the evaluation show?'],
  ['limitations','Assumptions and limitations','What remains uncertain or unverified?']
]
export function Review({notes,setNotes}){
  const {values,saved}=notes
  const clean=saved?.values===values
  return <>
    <div className="eyebrow">Evidence notebook</div><h1>Safety review</h1>
    <p className="lead">Keep the evidence behind a study together with its limitations.</p>
    <div className="studio">
      <form className="paper note-form" onSubmit={e=>{e.preventDefault();setNotes({values,saved:{values,at:new Date().toISOString()}})}}>
        {fields.map(([key,label,placeholder])=><label key={key}>{label}
          <textarea rows={key==='source'?2:3} required maxLength={4000} placeholder={placeholder}
            value={values[key]||''} onChange={e=>{e.target.setCustomValidity(e.target.value.trim()?'':'Enter a note.');setNotes({...notes,values:{...values,[key]:e.target.value}})}}/>
        </label>)}
        <div className="actions">
          <button className="btn dark" disabled={clean}>{clean?<><Check/>Added to report</>:<><Save/>{saved?'Update report':'Add to report'}</>}</button>
          {saved&&<a className="text-link" href="#reports">View report</a>}
        </div>
      </form>
      <aside className="paper context">
        <ShieldCheck size={34}/><h3>Review scope</h3>
        <p>Your entries appear as researcher notes. WildEdge does not independently verify them or issue a safety rating.</p>
        <p>Notes stay in this tab until you refresh or close it. Export a copy from Reports to keep them.</p>
      </aside>
    </div>
  </>
}

export function Reports({records,notes}){
  const entries=Object.entries(records).sort((a,b)=>b[1].at.localeCompare(a[1].at))
  const saved=notes.saved
  const ready=entries.length>0||!!saved
  function download(){
    const report={project:'WildEdge',exported:new Date().toISOString(),analyses:records,researcher_notes:saved}
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
    const link=document.createElement('a')
    link.href=url
    link.download='WildEdge-report-'+report.exported.slice(0,10)+'.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(url),5000)
  }
  function print(){
    const closed=[...document.querySelectorAll('.report-body details:not([open])')]
    closed.forEach(d=>d.open=true)
    window.print()
    closed.forEach(d=>d.open=false)
  }
  return <>
    <div className="eyebrow">Current session</div><h1>Research reports</h1>
    <p className="lead">Your report includes the latest successful result from each tool and any review notes you add. Export it before refreshing or closing this tab.</p>
    {ready?<div className="report-body">
      <div className="actions"><button className="btn dark" onClick={download}><Download/>Download JSON</button>
        <button className="btn border" onClick={print}><Printer/>Print or save PDF</button></div>
      {entries.map(([id,entry])=><Output key={id} id={id} entry={entry} report/>)}
      {saved&&<section className="paper results notes">
        <div className="eyebrow">Researcher notes · {stamp(saved.at)}</div><h2>Safety review</h2>
        {fields.map(([key,label])=><div key={key}><h3>{label}</h3><p>{saved.values[key]}</p></div>)}
        <a href="#review" className="text-link">Edit notes</a>
      </section>}
    </div>:<section className="paper start-report">
      <Helix className="report-helix"/><Files size={32}/><h2>Start a report</h2>
      <p>Run an analysis or add a review note to begin.</p>
      <div className="actions"><a href="#workspace" className="btn dark"><LayoutGrid/>Open workspace</a><a href="#review" className="btn border">Add notes</a></div>
    </section>}
  </>
}
