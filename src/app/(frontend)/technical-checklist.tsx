"use client"

import { useEffect, useState } from "react"
import { practiceProject, priorities, requirements, sequence, type Requirement, type SkillProgress, type SkillStatus } from "@/lib/technical-curriculum"
import type { Role } from "@/lib/techmap"
import {Icon} from "./atlas"
import {label, panel} from "./product-ui"

const card = panel
const control = "min-h-11 max-w-full rounded-lg border border-input-line bg-white px-3 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-map"
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-map"
const priorityStyle = {Essential:"bg-warm text-indigo-map",Recommended:"bg-cool text-cool-ink",Optional:"bg-paper text-muted",Advanced:"bg-cool text-cool-ink"}
const projectLabel = ["Beginner project","Core skills project","Intermediate project","Advanced project","Final portfolio project"]

function tally(items:Requirement[], progress:SkillProgress) {
  return {total:items.length, done:items.filter(s=>progress[s.id]==="completed").length, learning:items.filter(s=>progress[s.id]==="learning").length}
}

function ProgressMeter({items,progress,label}:{items:Requirement[];progress:SkillProgress;label:string}) {
  const {total,done,learning}=tally(items,progress)
  return <div className="min-w-0">
    <p className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm font-semibold"><span>{label}</span><span>{done}/{total} complete</span></p>
    {total>0&&<div role="progressbar" aria-label={`${label} progress`} aria-valuenow={done} aria-valuemax={total} className="mt-2 h-2 overflow-hidden rounded-full bg-line"><div className="h-full origin-left rounded-full bg-indigo-map motion-safe:transition-transform motion-safe:duration-500" style={{transform:`scaleX(${done/total})`}}/></div>}
    {learning>0&&<p className="mt-1 text-sm text-muted">{learning} currently learning</p>}
  </div>
}

export function TechnicalJourney({role,progress,open}:{role:Role;progress:SkillProgress;open:()=>void}) {
  const all=requirements(role), essential=all.filter(s=>s.priority==="Essential"), next=essential.find(s=>progress[s.id]!=="completed")
  return <section className={`${card} mt-4`}>
    <h2 className="mb-3 font-display text-2xl font-bold">Technical checklist</h2>
    <ProgressMeter items={all} progress={progress} label="Overall skills"/>
    <p className="mt-3 text-sm text-muted">{next?`Next essential skill: ${next.name} · ${sequence[next.stage]}`:"All essential checklist items are complete."}</p>
    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{priorities.map(p=><ProgressMeter key={p} label={p} items={all.filter(s=>s.priority===p)} progress={progress}/>)}</div>
    <button className={`${focus} mt-3 min-h-11 rounded text-sm font-bold text-indigo-map hover:underline`} onClick={open}>Continue technical checklist →</button>
  </section>
}

export default function TechnicalChecklist({role,progress,account,busy,onSave,onSignIn,initialStage=0}:{role:Role;progress:SkillProgress;account:boolean;busy:boolean;onSave:(key:string,status:SkillStatus)=>void;onSignIn:()=>void;initialStage?:number}) {
  const [category,setCategory]=useState("all"),[priority,setPriority]=useState("all"),[status,setStatus]=useState("all")
  const [expanded,setExpanded]=useState<number[]>([initialStage])
  const [collapsedMatches,setCollapsedMatches]=useState<number[]>([])
  useEffect(()=>{
    if(initialStage===0) return
    const target=document.querySelector<HTMLButtonElement>(`#tech-stage-${initialStage} button`)
    target?.focus({preventScroll:true})
    target?.scrollIntoView({block:"start"})
  },[initialStage])
  const all=requirements(role)
  const categories=[...new Set(all.map(s=>s.category))]
  const essential=all.filter(s=>s.priority==="Essential")
  const unfinished=essential.filter(s=>progress[s.id]!=="completed")
  const next=unfinished[0]
  const counts=tally(all,progress)
  const pct=counts.total?Math.round(counts.done/counts.total*100):0
  const filtered=all.filter(s=>(category==="all"||s.category===category)&&(priority==="all"||s.priority===priority)&&(status==="all"||status===(progress[s.id]??"not-started")||(status==="unfinished"&&progress[s.id]!=="completed")))
  const filtering=category!=="all"||priority!=="all"||status!=="all"
  return <section id="technical-checklist" tabIndex={-1} aria-labelledby="technical-title" className={`mb-9 scroll-mt-24 rounded-2xl ${focus}`}>
    <div className="overflow-hidden rounded-xl border border-[#34455d] bg-night text-white">
      <div className="grid items-start gap-5 p-5 sm:p-7 lg:grid-cols-[1.65fr_1fr]">
        <div>
          <p className={`${label} flex items-center gap-2 text-flare`}><Icon name="route" size={17}/> TECHNICAL LEARNING PATH</p>
          <h2 id="technical-title" className="mt-2 font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">What You Need to Learn</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#c3cddd]">Start with the essential skills for {role.title}. Pick recommended tools and advanced topics based on the roles and projects you want to pursue.</p>
          {account?<p className="mt-3 text-sm font-semibold text-flare">Changes sync to My Journey.</p>:<button className={`${focus} mt-2 min-h-11 rounded text-left text-sm font-bold text-flare hover:underline print:hidden`} onClick={onSignIn}>Sign in to save checklist progress →</button>}
        </div>
        <div className="rounded-lg border border-[#4c5f78] bg-white p-4 text-ink">
          <p className="mb-3 text-3xl font-extrabold tracking-tight text-indigo-map" aria-live="polite">{pct}% complete</p>
          <ProgressMeter items={all} progress={progress} label="All skills"/>
          <p className="mt-3 text-sm font-semibold">{unfinished.length} essential {unfinished.length===1?"skill":"skills"} remaining</p>
          {next&&<p className="mt-1 text-sm leading-relaxed text-muted">Up next: <strong className="text-ink">{next.name}</strong> · Stage {next.stage+1}</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 border-t border-line bg-white px-5 py-4 text-ink sm:px-7 lg:grid-cols-4">{priorities.map(p=><ProgressMeter key={p} label={p} items={all.filter(s=>s.priority===p)} progress={progress}/>)}</div>
    </div>
    <details className={`${card} mt-4`}>
      <summary className={`${focus} min-h-11 cursor-pointer rounded text-lg font-extrabold`}>Progress by category</summary>
      <div className="grid gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-3">{categories.map(c=><ProgressMeter key={c} label={c} items={all.filter(s=>s.category===c)} progress={progress}/>)}</div>
    </details>
    <div className="my-5 flex flex-wrap items-end gap-2.5 print:hidden">
      <label className="grid w-full min-w-0 gap-1 text-sm font-semibold sm:w-auto sm:max-w-full">Category<select className={`${control} min-w-0 w-full`} value={category} onChange={e=>{setCategory(e.target.value);setCollapsedMatches([])}}><option value="all">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
      <label className="grid gap-1 text-sm font-semibold">Priority<select className={control} value={priority} onChange={e=>{setPriority(e.target.value);setCollapsedMatches([])}}><option value="all">All priorities</option>{priorities.map(p=><option key={p}>{p}</option>)}</select></label>
      <label className="grid gap-1 text-sm font-semibold">Status<select className={control} value={status} onChange={e=>{setStatus(e.target.value);setCollapsedMatches([])}}><option value="all">All statuses</option><option value="unfinished">Unfinished</option><option value="not-started">Not started</option><option value="learning">Currently learning</option><option value="completed">Completed</option></select></label>
      {filtering&&<button className={`${control} text-indigo-map`} onClick={()=>{setCategory("all");setPriority("all");setStatus("all")}}>Clear filters</button>}
    </div>
    {filtering&&<p role="status" className="mb-3 text-sm text-muted">{filtered.length} matching skills</p>}
    {filtered.length===0&&<p className={card}>No skills match these filters.</p>}
    <div className="relative space-y-3 before:absolute before:inset-y-4 before:left-[18px] before:w-0.5 before:bg-input-line sm:ml-4">
      {sequence.map((label,stage)=>{
        const group=all.filter(s=>s.stage===stage),visible=filtered.filter(s=>s.stage===stage)
        if(!visible.length)return null
        const {done,total}=tally(group,progress)
        const project=practiceProject(role,stage)
        const must=group.filter(s=>s.priority==="Essential")
        const open=filtering?!collapsedMatches.includes(stage):expanded.includes(stage)
        const practice=(must.length?must:group).slice(0,4).map(s=>s.name)
        return <section className={`relative ml-9 rounded-xl border bg-white p-3 transition-colors sm:ml-12 sm:p-5 ${open?"border-indigo-map":"border-line"}`} key={label} aria-labelledby={`tech-stage-${stage}`}>
          <h3 id={`tech-stage-${stage}`}>
            <button className={`${focus} flex min-h-11 w-full scroll-mt-24 flex-wrap items-center gap-x-3 gap-y-1 rounded text-left`} aria-expanded={open} aria-controls={`tech-stage-panel-${stage}`} onClick={()=>(filtering?setCollapsedMatches:setExpanded)(prev=>prev.includes(stage)?prev.filter(x=>x!==stage):[...prev,stage])}>
              <span className={`absolute top-4 -left-[33px] grid size-7 place-items-center rounded-full border font-mono text-[12px] font-semibold transition-colors sm:-left-[44px] sm:size-8 ${done===total?"border-input-line bg-cool text-cool-ink":open?"border-indigo-map bg-warm text-indigo-map":"border-line bg-white text-muted"}`}>{done===total?<Icon name="check" size={15}/>:String(stage+1).padStart(2,"0")}</span>
              <span className="font-display text-xl font-bold">{label}</span>
              <span className="ml-auto text-sm font-semibold text-muted">{done}/{total} complete</span><span className="text-indigo-map" aria-hidden="true">{open?"−":"+"}</span>
            </button>
          </h3>
          <div id={`tech-stage-panel-${stage}`} hidden={!open} className={open?"mt-3 motion-safe:animate-arrive":"mt-3"}>
            {project&&<div className="mb-4 rounded-lg border-l-2 border-indigo-map bg-paper p-4 text-sm leading-relaxed">
              <h4 className="font-display text-lg font-bold">{projectLabel[stage]}</h4><p className="mt-1">{project}</p>
              <p className="mt-2 text-muted"><strong>Practice:</strong> {practice.join(" · ")}</p>
              <p className="mt-1 text-muted"><strong>{stage===4?"Portfolio check:":"Ready to move on when:"}</strong> {stage===4?"A reviewer can reproduce the outcome and understand your decisions, results and limitations.":"You can demonstrate the stage’s essential skills and explain one correction you made after testing."}</p>
              {stage===4&&role.curriculum?.credentialNote&&<p className="mt-1 text-muted"><strong>Qualification guidance:</strong> {role.curriculum.credentialNote}</p>}
            </div>}
            <div className="divide-y divide-line">{visible.map(s=><SkillRow key={s.id} item={s} status={progress[s.id]??"not-started"} busy={busy} onChange={value=>onSave(s.id,value)}/>)}</div>
          </div>
        </section>
      })}
    </div>
  </section>
}

function SkillRow({item:s,status,busy,onChange}:{item:Requirement;status:SkillStatus;busy:boolean;onChange:(value:SkillStatus)=>void}) {
  return <div className="grid min-w-0 items-start gap-x-4 py-2 sm:grid-cols-[minmax(0,1fr)_auto]">
    <details className="min-w-0">
      <summary className={`${focus} min-h-11 cursor-pointer rounded py-2.5`}>
        <span className="font-semibold">{s.name}</span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-4 text-sm text-muted"><span className={`rounded px-2 py-0.5 text-[12px] font-bold ${priorityStyle[s.priority]}`}>{s.priority}</span>{s.difficulty} <span aria-hidden="true">·</span> {s.category}</span>
      </summary>
      <dl className="grid gap-3 pb-3 pl-4 text-sm leading-relaxed md:grid-cols-2">{[["What it is",s.description],["Why professionals use it",s.purpose],["Why it matters here",s.importance],["What to study",s.topics],["Try it in a project",s.example],["Learn first",s.prerequisites],["Before moving on",s.ready]].map(([title,text])=><div key={title}><dt className="font-bold">{title}</dt><dd className="mt-0.5 text-muted">{text}</dd></div>)}</dl>
      {s.source&&<a className={`${focus} ml-4 inline-flex min-h-11 items-center rounded text-sm font-bold text-indigo-map hover:underline`} href={s.source} target="_blank" rel="noreferrer">Read the learning resource ↗</a>}
    </details>
    <select aria-label={`Progress for ${s.name}`} className={`${control} mb-1 ml-4 w-fit sm:mt-1 sm:ml-0 print:hidden`} value={status} disabled={busy} onChange={e=>onChange(e.target.value as SkillStatus)}><option value="not-started">Not started</option><option value="learning">Currently learning</option><option value="completed">Completed</option></select>
  </div>
}
