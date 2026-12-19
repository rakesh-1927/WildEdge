import { useEffect, useRef, useState } from 'react'
import { Binoculars, ChevronLeft, ChevronRight, Dna, Mouse, Pause, Play, Scan } from 'lucide-react'
import { imageSources, species } from './content'

export function Animal({ animal, eager = false }) {
  return <div className={'animal ' + animal.slug}>
    <img src={animal.slug === 'elephant' ? imageSources.elephant : imageSources.pair}
      alt={animal.alt} loading={eager ? 'eager' : 'lazy'} draggable="false" />
  </div>
}

export function Helix({ className }) {
  // A pair of strands with a gradual change of depth, drawn as a field of points.
  const strands = [[], []], links = [], dots = []
  for (let i = 0; i <= 156; i++) {
    const t = i / 156
    const x = t * 740, angle = t * Math.PI * 5.2 - 0.8
    const axis = 158 - 30 * Math.sin(1.8 * Math.PI * t)
    const depth = Math.cos(angle), offset = Math.sin(angle) * (84 + 23 * t)
    for (let j = 0; j < 2; j++) {
      const sign = j ? 1 : -1
      const y = axis + sign * offset, z = sign * depth
      strands[j].push(x + ',' + y)
      dots.push(<circle key={i + '-' + j} style={{'--order':i}} cx={x} cy={y} r={2.35 + z * 1.05} opacity={0.66 + 0.31 * z}/>)
    }
    if (i % 3 === 0) links.push(<line key={i} x1={x} x2={x} y1={axis - offset} y2={axis + offset}/>)
  }
  return <svg className={className} viewBox="0 0 740 320" fill="currentColor" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1.5" strokeDasharray="1 5" strokeLinecap="round" opacity=".69">{links}</g>
    {strands.map((s,i) => <polyline key={i} points={s.join(' ')} fill="none" stroke="currentColor" opacity=".36"/>)}
    {dots}
  </svg>
}

function Ambience() {
  const audio = useRef(null)
  const [enabled, setEnabled] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => () => { audio.current?.close() }, [])
  async function toggle() {
    if (audio.current) {
      const context = audio.current
      audio.current = null
      setEnabled(false)
      await context.close()
      return
    }
    try {
      // A quiet wind bed and short, spaced birdsong. Only started by a button press.
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      audio.current = ctx
      await ctx.resume()
      if (audio.current !== ctx) return
      const size = Math.floor(ctx.sampleRate * 18)
      const buffer = ctx.createBuffer(2, size, ctx.sampleRate)
      for (let channel=0; channel<2; channel++) {
        const sound = buffer.getChannelData(channel)
        let wind=0, leaves=0
        for (let i=0; i<size; i++) {
          const t=i/ctx.sampleRate
          wind=0.984*wind+0.006*(Math.random()-0.5)
          leaves=0.71*leaves+0.005*(Math.random()-0.5)
          sound[i]=(wind+leaves)*(0.65+0.21*Math.sin(t*Math.PI/3)+0.1*Math.cos(t*Math.PI*2/9))
        }
        for (const [start,hz] of [[.6,2550],[.86,2420],[1.19,2350],[5,1710],[5.42,1950],[10.4,2150],[10.61,2250],[15.4,1670]]) {
          let phase = 0
          for (let i=0;i<ctx.sampleRate*.19;i++) {
            const t=i/(ctx.sampleRate*.19)
            phase+=2*Math.PI*(hz+360*Math.sin(4.3*t)+80*Math.sin(14*t))/ctx.sampleRate
            sound[Math.floor(start*ctx.sampleRate)+i] += (channel ? .012 : .017)*Math.sin(phase)*Math.sin(Math.PI*t)**3
          }
        }
      }
      const source=ctx.createBufferSource()
      source.buffer=buffer
      source.loop=true
      source.connect(ctx.destination)
      source.start()
      setEnabled(true)
    } catch {
      audio.current?.close()
      audio.current=null
      setUnavailable(true)
    }
  }
  return <button className="ambience" type="button" aria-pressed={enabled} onClick={toggle}
    disabled={unavailable} title="Synthesized forest ambience">
    <span className="wave" aria-hidden="true">{[8,15,23,12,18,8].map((n,i)=><i key={i} style={{height:n,animationDelay: i*-.24+'s'}}/>)}</span>
    {unavailable ? 'Sound unavailable' : enabled ? 'Sound on' : 'Sound off'}
  </button>
}

const dust = Array.from({length:30},(_,i) => <i key={i} style={{
  left: (20 + i*53%79)+'%', top:(7+i*29%86)+'%', width: (1+i%3) + 'px',
  animationDelay: -(i%11) + 's', animationDuration: (10+i%7) + 's'
}}/>)

export function Hero({ showAnimal, slide, setSlide, paused, setPaused }) {
  const frame=useRef(null), start=useRef(null)
  const move = n => setSlide(i => (i + n + species.length) % species.length)
  const animal=species[slide]
  useEffect(() => {
    if (paused) return
    const el=frame.current
    if (!matchMedia('(pointer:fine)').matches) return
    let ticket
    const track = e => {
      cancelAnimationFrame(ticket)
      ticket=requestAnimationFrame(()=>{
        el.style.setProperty('--dx',(0.5 - e.clientX / innerWidth)*14 + 'px')
        el.style.setProperty('--dy',(0.5 - e.clientY / innerHeight)*9 + 'px')
      })
    }
    el.addEventListener('pointermove',track)
    return () => {
      cancelAnimationFrame(ticket)
      el.removeEventListener('pointermove',track)
      el.style.removeProperty('--dx')
      el.style.removeProperty('--dy')
    }
  }, [paused])
  return <section className="hero" ref={frame} aria-label="Featured wildlife"
    onTouchStart={e=>{start.current=e.touches[0]}}
    onTouchEnd={e=>{
      if(!start.current)return
      const dx=e.changedTouches[0].clientX-start.current.clientX
      const dy=e.changedTouches[0].clientY-start.current.clientY
      if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.6)move(dx<0?1:-1)
      start.current=null
    }}>
    <div className="landscape" aria-hidden="true">
      <img className="canopy" src={imageSources.elephant} alt=""/>
      {species.map((s,i)=><div key={s.slug} className={'scene ' + s.slug + (i===slide?' showing':'')}>
        <div className="drift"><Animal animal={s} eager/></div>
      </div>)}
    </div>
    <div className="mist" aria-hidden="true">{dust}</div>
    <div className="hero-copy wrap">
      <div className="eyebrow light"><span className="fine-line"/>Conservation intelligence</div>
      <h1>Wildlife,<br/><em>decoded.</em></h1>
      <p>Explore species, compare DNA and discover how changing habitats shape the future of wildlife.</p>
      <div className="actions">
        <a href="#species" className="btn lime"><Binoculars/>Explore species</a>
        <a href="#genome" className="btn glass"><Dna/>Compare DNA</a>
      </div>
    </div>
    <div className="hero-foot wrap">
      <div className="media-switches">
        <Ambience/>
        <span className="divider"/>
        <button className="motion-toggle" onClick={()=>setPaused(!paused)}
          aria-label={paused?'Enable motion':'Pause motion'} title={paused?'Enable motion':'Pause motion'}>
          {paused?<Play size={16}/>:<Pause size={16}/>}
        </button>
      </div>
      <button className="scroll-link" onClick={()=>document.getElementById('discover').scrollIntoView({behavior:paused?'instant':'smooth'})}>
        <Mouse size={19}/> Scroll to explore
      </button>
      <div className="pager">
        <button className="species-caption" onClick={()=>showAnimal(animal)} aria-live="polite" aria-label={'View '+animal.name+' profile'}>
          <Scan size={24}/><span key={animal.slug}>{animal.name}<i>{animal.latin}</i></span>
        </button>
        <button className="round" onClick={()=>move(-1)} aria-label="Previous species"><ChevronLeft/></button>
        <button className="round" onClick={()=>move(1)} aria-label="Next species"><ChevronRight/></button>
      </div>
    </div>
  </section>
}
