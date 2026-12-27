import {practiceProject, requirements, sequence} from "@/lib/technical-curriculum"
import type {Journey, Role} from "@/lib/techmap"
import type {Activity} from "@/lib/journey-activity"
import {Icon} from "./atlas"
import {label, panel, secondary} from "./product-ui"

const actionLabels={roadmap:"Saved roadmap",skills:"Updated skill checklist",milestones:"Updated milestones",notes:"Saved personal notes"} as const
const formatter=new Intl.DateTimeFormat("en",{dateStyle:"medium",timeStyle:"short"})

export function JourneyOverview({role,roles,journey,activity,open,nextRole}:{role?:Role;roles:Role[];journey:Journey;activity:Activity[];open:(role:Role,stage?:number)=>void;nextRole:(role:Role)=>void}) {
  const items=role?requirements(role):[]
  const prior=role?journey.technical?.[role.id]??{}:{}
  const done=items.filter(s=>prior[s.id]==="completed").length
  const learning=items.filter(s=>prior[s.id]==="learning").length
  const essential=items.filter(s=>s.priority==="Essential"&&prior[s.id]!=="completed")
  const next=essential[0]??items.find(s=>prior[s.id]==="learning")
  const pct=items.length?Math.round(done/items.length*100):0
  const projectDone=Boolean(role&&(prior["role-5"]==="completed"||journey.completed[role.id]?.includes(5)))
  const projectStatus=projectDone?"Completed":prior["role-5"]==="learning"?"In progress":"Not started"
  return <div className="mb-5 space-y-4">
    {role&&<>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[[`${pct}%`,"Overall skill progress","route"],[done,"Skills completed","check"],[learning,"Currently learning","book"],[essential.length,"Essentials remaining","compass"]].map(([value,text,icon])=><div className={panel} key={text}><span className="grid size-9 place-items-center rounded-lg bg-warm text-indigo-map"><Icon name={String(icon)} size={18}/></span><p className="mt-3 text-3xl leading-none font-extrabold tracking-tight tabular-nums">{value}</p><p className="mt-2 text-sm font-bold text-muted">{text}</p></div>)}</div>
      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <section className="rounded-xl border border-[#34455d] bg-night p-5 text-white sm:p-6">
          <p className={`${label} text-flare`}>ACTIVE CAREER</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight">{role.title}</h2>
          <p className="mt-2 text-sm text-[#c3cddd]">{next?`Recommended next: ${next.name} · ${sequence[next.stage]}`:"No unfinished essential skills. Review your roadmap for optional practice."}</p>
          <div className="mt-5 space-y-2">{sequence.map((name,i)=>{const group=items.filter(s=>s.stage===i),total=group.length,complete=group.filter(s=>prior[s.id]==="completed").length;return <div className="grid grid-cols-[minmax(0,1fr)_minmax(40px,1fr)_auto] items-center gap-2 text-sm sm:gap-4" key={name}><span>{name}</span><progress aria-label={`${name} skill progress`} className="h-2 w-full accent-flare" value={complete} max={total||1}/><span className="font-semibold tabular-nums text-[#c3cddd]">{complete}/{total}</span></div>})}</div>
          <button className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-flare px-4 text-sm font-extrabold text-night hover:bg-[#ffd1b1]" onClick={()=>open(role,next?.stage)}>Continue learning <Icon name="arrow" size={17}/></button>
        </section>
        <section className={panel}><p className={`${label} text-indigo-map`}>PORTFOLIO PROJECT</p><h2 className="mt-2 text-xl font-extrabold">Build something you can show</h2><p className="mt-3 text-sm leading-relaxed text-muted">{practiceProject(role,4)}</p><p className="mt-4 inline-block rounded-md bg-warm px-2.5 py-1 text-sm font-bold text-indigo-map">{projectStatus}</p><p className="mt-2 text-sm text-muted">Based on your portfolio skill and practical application milestone.</p><button className={`${secondary} mt-4`} onClick={()=>open(role,4)}>Open project brief <Icon name="arrow" size={16}/></button></section>
      </div>
    </>}
    <div className="grid gap-4 lg:grid-cols-2">
      <section className={panel}><h2 className="text-xl font-extrabold">Saved careers <span className="text-muted">({journey.saved.length})</span></h2>
        {journey.saved.length?<ul className="mt-2 divide-y divide-line">{journey.saved.map(id=>{const saved=roles.find(r=>r.id===id);return <li key={id}>{saved?<button className="flex min-h-11 w-full items-center justify-between gap-2 rounded text-left text-sm font-bold hover:text-indigo-map" onClick={()=>nextRole(saved)} aria-pressed={role?.id===id}>{saved.title}<span className="shrink-0 text-xs font-bold text-indigo-map">{role?.id===id?"Active":"Set active →"}</span></button>:<p className="py-3 text-sm text-muted">Roadmap unavailable; progress kept.</p>}</li>})}</ul>:<p className="mt-2 text-sm text-muted">Save any roadmap to add it here.</p>}
      </section>
      <section className={panel}><h2 className="text-xl font-extrabold">Recent learning activity</h2>
        {activity.length?<ul className="mt-2 divide-y divide-line">{activity.slice(0,5).map((entry,i)=><li key={`${entry.at}-${entry.role}-${entry.kind}-${i}`} className="flex items-start gap-3 py-3 text-sm"><span className="mt-0.5 text-indigo-map"><Icon name={entry.kind==="roadmap"?"bookmark":"check"} size={17}/></span><div><strong>{actionLabels[entry.kind]}</strong><p className="mt-0.5 text-muted">{roles.find(r=>r.id===entry.role)?.title??"Unavailable roadmap"} · <time dateTime={entry.at}>{formatter.format(new Date(entry.at))}</time></p></div></li>)}</ul>:<p className="mt-2 text-sm leading-relaxed text-muted">New saves and progress updates will appear here. Earlier activity was not recorded.</p>}
      </section>
    </div>
  </div>
}
