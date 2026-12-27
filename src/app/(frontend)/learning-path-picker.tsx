"use client"

import {useEffect,useRef,useState} from "react"
import {Icon} from "./atlas"
import type {LearningPath,Program} from "@/lib/learning-path"
import {input, primary as action} from "./product-ui"

const options = [
  {id:"degree",title:"Choose a Degree or Academic Program",text:"Find careers that build on what you study, studied, or plan to study.",icon:"book",tone:"bg-[#ece8ff] text-[#4832ba]",tag:"ACADEMIC PATH"},
  {id:"self",title:"Self-Learning Path",text:"Explore every role and build your skills with courses and hands-on projects.",icon:"route",tone:"bg-[#def1e9] text-[#19674f]",tag:"INDEPENDENT PATH"},
  {id:"all",title:"Explore All Technology Careers",text:"Browse the full atlas without choosing a degree or study plan.",icon:"compass",tone:"bg-[#fbe8e1] text-[#a33e2c]",tag:"OPEN EXPLORATION"},
] as const

export default function LearningPathPicker({programs,save,cancel,busy,loading,error,retry}:{programs:Program[];save:(p:LearningPath)=>void;cancel?:()=>void;busy:boolean;loading:boolean;error:boolean;retry:()=>void}) {
  const [step,setStep]=useState<"start"|"degree"|"other">("start")
  const [query,setQuery]=useState(""),[other,setOther]=useState("")
  const target=useRef<HTMLHeadingElement>(null)
  useEffect(()=>{if(step!=="start")target.current?.focus()},[step])
  const phrase=query.trim().toLowerCase().replace(/\s+/g," ")
  const shown=programs.filter(p=>`${p.title} ${p.keywords}`.toLowerCase().includes(phrase))
  return <section aria-labelledby="learning-options" className="rounded-xl border border-line bg-white p-5 sm:p-8">
    <div className="mb-5 flex min-h-11 flex-wrap items-center justify-between gap-2">
      <p className="flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[.13em] text-indigo-map"><Icon name="route" size={17}/> {step==="start"?"01 / CHOOSE YOUR ROUTE":"02 / ACADEMIC PATH"}</p>
      <div className="flex flex-wrap gap-3">
        {step!=="start"&&<button className="min-h-11 px-2 text-sm font-bold text-indigo-map hover:underline" onClick={()=>setStep(step==="other"?"degree":"start")}>← Back</button>}
        {cancel&&<button className="min-h-11 px-2 text-sm font-bold text-muted hover:underline" onClick={cancel}>Cancel change</button>}
      </div>
    </div>
    <h2 ref={target} id="learning-options" tabIndex={-1} className="font-display text-[clamp(28px,4vw,42px)] leading-tight font-bold tracking-[-.055em]">{step==="start"?"How do you want to explore tech?":step==="degree"?"Find your degree or program.":"Tell us what you studied."}</h2>
    <p className="mt-2 mb-6 max-w-2xl text-sm leading-relaxed text-muted">{step==="start"?"Choose a starting point, not a restriction. You can switch paths anytime, and your saved roadmaps and progress stay with you.":step==="degree"?"Choose a program to see related careers. The matches are suggestions, not eligibility rules.":"If your program isn’t listed, you can still browse the full catalog and filter by skills or technology field."}</p>
    {step==="start"&&<div className="grid gap-3 md:grid-cols-3">{options.map(o=><button key={o.id} disabled={busy} onClick={()=>o.id==="degree"?setStep("degree"):save({mode:o.id})} className="group flex min-h-[208px] flex-col items-start rounded-xl border border-line bg-paper p-5 text-left transition-colors hover:border-indigo-map disabled:opacity-55">
      <div className="flex w-full items-center justify-between gap-2"><span className="grid size-11 place-items-center rounded-lg bg-warm text-indigo-map"><Icon name={o.icon} size={22}/></span><span className="font-mono text-[12px] font-semibold text-muted">{o.tag}</span></div>
      <h3 className="mt-4 font-display text-xl leading-tight font-bold tracking-[-.035em]">{o.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{o.text}</p>
      <span className="mt-auto flex items-center gap-2 pt-4 text-sm font-bold text-indigo-map">{o.id==="degree"?"Find a program":o.id==="self"?"Explore self-learning":"Browse careers"} <Icon name="arrow" size={16}/></span>
    </button>)}</div>}
    {step==="degree"&&<>
      <div className="mb-4 max-w-xl"><input aria-label="Search degree programs" placeholder="Search degrees, e.g. CS or Statistics…" value={query} onChange={e=>setQuery(e.target.value)} className={input}/></div>
      {loading&&<p role="status" className="mb-4 text-sm text-muted">Loading academic programs…</p>}
      {error&&<div className="mb-4 text-sm text-muted">Programs couldn’t be loaded. <button onClick={retry} className="min-h-11 font-bold text-indigo-map underline">Try again</button></div>}
      {!loading&&!error&&shown.length===0&&<p className="mb-4 text-sm text-muted">{programs.length?"No matching programs. Try another search or choose Other Degree.":"No academic programs have been published yet. You can choose Other Degree or go back to explore every career."}</p>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{shown.map(p=><button key={p.id} disabled={busy} onClick={()=>save({mode:"degree",program:p.id})} className="flex min-h-20 items-center justify-between gap-3 rounded-xl border border-line bg-paper p-4 text-left hover:border-indigo-map disabled:opacity-55"><span><strong className="block font-display text-lg leading-tight">{p.title}</strong><span className="mt-1 block text-sm text-muted">{p.careers.length} {p.careers.length===1?"related role":"related roles"}</span></span><span className="shrink-0 text-indigo-map"><Icon name="arrow" size={17}/></span></button>)}
      <button onClick={()=>setStep("other")} className="flex min-h-20 items-center justify-between gap-3 rounded-xl border border-dashed border-input-line bg-paper p-4 text-left hover:border-indigo-map"><span><strong className="block font-display text-lg">Other Degree</strong><span className="mt-1 block text-sm text-muted">My program isn’t listed</span></span><Icon name="arrow" size={17}/></button></div>
    </>}
    {step==="other"&&<form className="flex max-w-2xl flex-wrap items-end gap-3" onSubmit={e=>{e.preventDefault();if(other.trim())save({mode:"other",name:other.trim()})}}><label className="min-w-0 flex-1 basis-60 text-sm font-bold">Degree or program name<input className={`${input} mt-2`} value={other} onChange={e=>setOther(e.target.value)} maxLength={100} required placeholder="e.g. Library and Information Science"/></label><button className={action} disabled={busy||!other.trim()}>Browse careers <Icon name="arrow" size={17}/></button></form>}
  </section>
}
