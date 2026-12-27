import type {ReactNode} from "react"
import { fields, popular, resources, type Field, type Role } from "@/lib/techmap"
import {Icon} from "./atlas"
import {Eyebrow, label, primary, secondary, wrap} from "./product-ui"

const routes = [
  {id:"software", title:"Software", icon:"code", at:"top-[17%] left-[7%]", path:"M118 97H176L245 168"},
  {id:"ai", title:"Data & AI", icon:"brain", at:"top-[16%] right-[4%]", path:"M473 93H419L366 151"},
  {id:"security", title:"Cybersecurity", icon:"shield", at:"bottom-[20%] left-[3%]", path:"M117 320H166L221 274"},
  {id:"cloud", title:"Cloud", icon:"cloud", at:"bottom-[22%] right-[4%]", path:"M474 312H428L370 262"},
]

function AtlasArtwork({choose}:{choose:(id:string)=>void}) {
  return <div className="group/atlas relative isolate mx-auto aspect-[1.42] w-full max-w-[620px]" onPointerMove={event=>{
    if(event.pointerType!=="mouse"||!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches)return
    const area=event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty("--atlas-x",`${event.clientX-area.left}px`)
    event.currentTarget.style.setProperty("--atlas-y",`${event.clientY-area.top}px`)
  }}>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden rounded-full bg-[radial-gradient(circle_at_var(--atlas-x,50%)_var(--atlas-y,50%),#bcd5a736,transparent_52%)] opacity-0 motion-safe:block motion-safe:transition-opacity motion-safe:group-hover/atlas:opacity-100"/>
    <svg aria-hidden="true" className="absolute inset-0 size-full motion-safe:animate-[atlas-drift_9s_ease-in-out_2]" viewBox="0 0 600 422" fill="none">
      <defs>
        <pattern id="iso-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="#72927a" strokeOpacity=".36" strokeWidth="1"/></pattern>
        <radialGradient id="iso-light"><stop stopColor="#426650"/><stop offset="1" stopColor="#15291e" stopOpacity="0"/></radialGradient>
        <linearGradient id="iso-top" x1="153" y1="94" x2="384" y2="290" gradientUnits="userSpaceOnUse"><stop stopColor="#3a5945"/><stop offset="1" stopColor="#253d30"/></linearGradient>
      </defs>
      <ellipse cx="303" cy="212" rx="290" ry="190" fill="url(#iso-light)"/>
      <rect x="24" y="36" width="552" height="350" rx="8" fill="url(#iso-grid)"/>
      <g stroke="#72927a" strokeOpacity=".56" strokeDasharray="3 6"><path d="M300 38v343M34 218h532"/><ellipse cx="300" cy="218" rx="211" ry="131"/><ellipse cx="300" cy="218" rx="247" ry="157"/></g>
      {routes.map(r=><path key={r.id} d={r.path} stroke="var(--color-flare)" strokeWidth="1.3" strokeDasharray="3 4" className="motion-safe:group-hover/atlas:animate-[atlas-flow_2s_linear_infinite]"/>)}
      {[84,54,24].map((offset,i)=><g key={offset} transform={`translate(0 ${offset})`}>
        <path d="M136 168v21l164 84 164-84v-21l-164 83z" fill={i===2?"#314e3c":"#203529"} stroke="#688b73"/>
        <path d="M300 251v22l164-84v-21z" fill="#304838" stroke="#587863"/>
        <path d="m136 168 164-84 164 84-164 83z" fill="url(#iso-top)" stroke={i===2?"#9db49c":"#5f806b"}/>
        <path d="m164 168 136-69 136 69-136 69zM194 168l106-54 106 54-106 54z" stroke="#689079"/>
        {i===2&&<><path d="m176 168 48-25 18 9 22-11m109 58-29-14-21 10v19m58-77-37 18 36 18 43-5m-198 23 34-17 16 8" stroke="var(--color-flare)" strokeWidth="1.6"/><path d="m245 166 55-28 55 28-55 29z" fill="var(--color-flare)" fillOpacity=".15" stroke="var(--color-flare)"/><path d="m270 170 29-15 28 14-28 15z" fill="var(--color-flare)" fillOpacity=".28" stroke="var(--color-flare)"/><path d="M188 154l17-9m166 44 17-9M300 118v17m0 65v14" stroke="#9db49c"/>{[[176,168],[264,141],[323,214],[423,168],[225,191],[381,137]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3.1" fill="var(--color-flare)"/>)}</>}
      </g>)}
      <path d="M36 54V40h14m500 0h14v14M36 364v14h14m500 0h14v-14" stroke="#9db49c"/>
      <path d="M291 402h18m-9-9v18" stroke="var(--color-flare)"/>
    </svg>
    {routes.map(r=><button key={r.id} type="button" onClick={()=>choose(r.id)} className={`absolute ${r.at} flex min-h-11 items-center gap-2 rounded-lg border border-input-line bg-night px-2 text-sm font-bold text-on-night shadow-lg transition hover:border-flare hover:bg-graphite motion-safe:hover:-translate-y-0.5 sm:px-3`}><span className="text-flare"><Icon name={r.icon} size={16}/></span>{r.title}</button>)}
  </div>
}

export function HomeAtlas({go,choose,roles,fieldTile,roleCard,openRole,programCount,ready}:{go:(v:"careers"|"roadmaps"|"assessment"|"guide"|"resources",options?:Record<string,string>)=>void;choose:(id:string)=>void;roles:Role[];fieldTile:(f:Field,index:number)=>ReactNode;roleCard:(r:Role)=>ReactNode;openRole:(r:Role)=>void;programCount:number;ready:boolean}) {
  const featuredIds=["software","ai","security","design"]
  const preview=roles.find(r=>r.id===popular[0].id)??popular[0]
  return <>
    <section className="overflow-hidden bg-night text-white">
      <div className={`${wrap} grid items-center gap-8 pt-12 pb-8 md:grid-cols-[.94fr_1.06fr] lg:gap-10 lg:pt-[70px] lg:pb-[60px]`}>
        <div className="relative z-10 min-w-0">
          <div className={`${label} inline-flex items-center gap-2 rounded-md border border-input-line bg-graphite px-3 py-2 text-flare`}><span className="size-1.5 rounded-full bg-flare"/> THE TECHNOLOGY CAREER ATLAS</div>
          <h1 className="mt-5 max-w-[620px] text-[clamp(2.75rem,6.4vw,5.35rem)] leading-[1.01] font-extrabold tracking-[-.072em]">Find your place<br className="hidden xl:block"/> in <span className="text-flare">technology.</span></h1>
          <p className="mt-5 max-w-md text-base leading-[1.75] text-[#c0cad9] sm:text-lg">Compare real tech roles, find a path that fits your background, and follow a roadmap from your first skill to a portfolio project.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button className="inline-flex min-h-12 items-center gap-3 rounded-lg bg-flare px-5 text-sm font-extrabold text-night transition-colors hover:bg-[#ffd1b1]" onClick={()=>go("careers")}>Explore careers <Icon name="arrow" size={17}/></button>
            <button className="inline-flex min-h-12 items-center gap-3 rounded-lg border border-[#57667a] px-5 text-sm font-extrabold text-white transition-colors hover:bg-graphite" onClick={()=>go("roadmaps")}><Icon name="route" size={17}/> Browse roadmaps</button>
          </div>
          <button className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#c0cad9] hover:text-flare" onClick={()=>go("assessment")}>Not sure where to start? Take the career assessment <Icon name="diagonal" size={15}/></button>
        </div>
        <AtlasArtwork choose={choose}/>
      </div>
    </section>
    <section aria-label="Catalog at a glance" className="border-b border-line bg-white">
      <div className={`${wrap} grid grid-cols-2 gap-y-5 py-5 sm:grid-cols-4 sm:py-7`}>
        {[[ready?String(roles.length):"—","Career roadmaps","route"],[String(fields.length),"Technology fields","grid"],[ready?String(programCount):"—","Academic programs","book"],[String(resources.length),"Learning resources","layers"]].map(([number,title,icon])=><div key={title} className="flex min-w-0 items-center gap-2.5 border-l border-line pl-3 first:border-0 first:pl-0 sm:gap-3 sm:pl-6"><span className="hidden size-10 shrink-0 place-items-center rounded-lg bg-warm text-indigo-map min-[400px]:grid"><Icon name={icon} size={19}/></span><div><strong className="block text-2xl leading-none font-extrabold tracking-tight tabular-nums">{number}</strong><p className="mt-1 text-sm font-semibold text-muted">{title}</p></div></div>)}
      </div>
    </section>
    <section className={`${wrap} py-12 sm:py-16`}>
      <Eyebrow>01 / The career directory</Eyebrow>
      <div className="mt-2 mb-6 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-3xl font-extrabold tracking-[-.045em] sm:text-[42px]">Explore by field</h2><p className="mt-2 text-base text-muted">Get to know the work before you choose a role.</p></div><button className={secondary} onClick={()=>go("careers",{browse:"fields"})}>All technology fields <Icon name="arrow" size={16}/></button></div>
      <div className="atlas-reveal grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{featuredIds.map((id,i)=>fieldTile(fields.find(f=>f.id===id)!,i))}</div>
    </section>
    <section className="border-y border-line bg-white">
      <div className={`${wrap} atlas-reveal grid items-center gap-7 py-12 md:grid-cols-[.88fr_1.12fr] lg:gap-16 lg:py-16`}>
        <div><Eyebrow>02 / Learn in the right order</Eyebrow><h2 className="mt-3 text-3xl leading-tight font-extrabold tracking-[-.05em] sm:text-5xl">A clearer path from curious to capable.</h2><p className="mt-4 max-w-lg text-base leading-relaxed text-muted">Every roadmap shows what to learn next and how to practice it. Save a career and carry your checklist, milestones, and notes with you.</p><button className={`${primary} mt-6`} onClick={()=>ready&&!roles.some(r=>r.id===preview.id)?go("roadmaps"):openRole(preview)}>Open an example roadmap <Icon name="arrow" size={16}/></button></div>
        <div className="rounded-xl border border-[#354459] bg-night p-5 text-white sm:p-7"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#34445a] pb-4"><div><p className={`${label} text-flare`}>ROADMAP PREVIEW</p><h3 className="mt-2 text-xl font-extrabold">{preview.title}</h3></div><span className="rounded-md border border-[#53637a] px-2.5 py-1.5 text-sm font-semibold text-[#c9d3e1]">Example path</span></div>
          <ol className="mt-4 space-y-1">{[["Foundations","Understand the building blocks"],["Core skills","Practice with tools and test your work"],["Portfolio","Show what you can do and explain your choices"]].map(([title,detail],i)=><li className="flex items-start gap-4 py-2.5" key={title}><span className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#6c523f] bg-[#332b2b] font-mono text-sm text-flare">0{i+1}</span><div><strong className="text-sm">{title}</strong><p className="mt-0.5 text-sm text-[#c0cad9]">{detail}</p></div></li>)}</ol>
        </div>
      </div>
    </section>
    <section className={`${wrap} py-12 sm:py-16`}><Eyebrow>03 / Role spotlights</Eyebrow><h2 className="mt-2 mb-6 text-3xl font-extrabold tracking-[-.045em] sm:text-[42px]">Compare different kinds of work</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[popular[0],popular[2],popular[4],popular[6]].map(p=>roleCard(roles.find(r=>r.id===p.id)??p))}</div></section>
    <section className="border-t border-line bg-white"><div className={`${wrap} py-12 sm:py-16`}><Eyebrow>04 / How TechMap works</Eyebrow><h2 className="mt-2 mb-7 text-3xl font-extrabold tracking-[-.045em] sm:text-[42px]">Three steps to get started</h2>
      <ol className="grid gap-6 sm:grid-cols-3">{[["Discover","Compare fields and roles, or use your academic program to find related careers."],["Build skills","Follow a sequence of topics and apply what you learn to practical projects."],["Track your work","Use My Journey to see what you’ve finished and decide what to tackle next."]].map(([title,text],i)=><li className="border-t border-line pt-4" key={title}><span className={`${label} text-indigo-map`}>0{i+1}</span><h3 className="mt-2 text-xl font-extrabold">{title}</h3><p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{text}</p></li>)}</ol>
      <button className={`${secondary} mt-7`} onClick={()=>go("guide")}>Read the beginner’s guide <Icon name="arrow" size={17}/></button>
    </div></section>
  </>
}
