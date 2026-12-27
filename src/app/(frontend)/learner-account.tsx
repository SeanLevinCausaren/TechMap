"use client"

import { useRef, useState, type FormEvent, type ReactNode } from "react"
import { approaches, goals, levels, type LearningProfile, type Theme } from "@/lib/learner-profile"
import { type LearningPath, type Program } from "@/lib/learning-path"
import { fields, type Role } from "@/lib/techmap"
import { requirements } from "@/lib/technical-curriculum"
import { Icon } from "./atlas"
import { Heading, input, label, panel, primary, secondary } from "./product-ui"

const field = "grid min-w-0 gap-1.5 text-sm font-bold"
const link = "min-h-11 text-left text-sm font-extrabold text-indigo-map hover:underline"
export const themes:Theme[]=["system","light","dark"]

export function PasswordField({name,title,fresh=false}:{name:string;title:string;fresh?:boolean}) {
  const [visible,setVisible]=useState(false)
  return <div className="min-w-0"><label className={field}>{title}<input name={name} className={`${input} pr-[5rem]`} type={visible?"text":"password"} autoComplete={fresh?"new-password":"current-password"} minLength={fresh?12:1} maxLength={128} required/></label><div className="relative h-0"><button type="button" aria-pressed={visible} aria-label={`${visible?"Hide":"Show"} ${title.toLowerCase()}`} onClick={()=>setVisible(!visible)} className="absolute right-0 bottom-0 min-h-11 px-3 text-sm font-bold text-indigo-map">{visible?"Hide":"Show"}</button></div></div>
}

export type AuthMode="login"|"signup"|"forgot"
export function AuthForm({mode,change,submit,busy,error}:{mode:AuthMode;change:(m:AuthMode)=>void;submit:(e:FormEvent<HTMLFormElement>)=>void;busy:boolean;error:string}) {
  return <div className="space-y-4">
    {mode==="forgot"?<div className="rounded-xl border border-line bg-warm p-4 text-sm leading-relaxed text-ink">Reset emails are not configured for this site. If you can still sign in, change your password in Account settings.</div>:<form key={mode} onSubmit={submit} className="space-y-4">
      <p className="text-sm leading-relaxed text-muted">{mode==="signup"?"Create your private learning workspace to save progress and get tailored recommendations.":"Pick up where you left off, on any device."}</p>
      {mode==="signup"&&<label className={field}>Full name<input autoFocus name="fullName" className={input} autoComplete="name" minLength={2} maxLength={100} required/></label>}
      <label className={field}>Email address<input autoFocus={mode==="login"} name="email" className={input} type="email" autoComplete="email" maxLength={254} required/></label>
      <PasswordField name="password" title="Password" fresh={mode==="signup"}/>
      {mode==="signup"?<><p className="text-sm text-muted">Use a password or passphrase with at least 12 characters.</p><PasswordField name="confirmation" title="Confirm password" fresh/></>:<div className="flex flex-wrap items-center justify-between gap-x-3"><label className="flex min-h-11 items-center gap-2 text-sm text-muted"><input name="remember" type="checkbox" className="size-4 accent-indigo-map"/> Keep me signed in for 7 days</label><button type="button" className={link} onClick={()=>change("forgot")}>Forgot password?</button></div>}
      {error&&<p role="alert" className="rounded-lg bg-warm p-3 text-sm font-bold text-ink">{error}</p>}
      <button disabled={busy} className={`${primary} w-full`}>{busy?"Please wait…":mode==="signup"?"Create account":"Sign in"} <Icon name="arrow" size={17}/></button>
    </form>}
    <button type="button" disabled={busy} onClick={()=>change(mode==="login"?"signup":"login")} className={link}>{mode==="login"?"New to TechMap? Create an account":"Back to sign in"}</button>
  </div>
}

function Select({title,options,value,change}:{title:string;options:readonly (readonly [string,string])[];value:string;change:(value:string)=>void}) {
  return <label className={field}>{title}<select className={input} value={value} onChange={e=>change(e.target.value)}>{options.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
}

export function LearningSetup({initial,path,programs,loading,busy,save,skip,editing=false}:{initial:LearningProfile|null;path:LearningPath|null;programs:Program[];loading:boolean;busy:boolean;save:(v:LearningProfile)=>Promise<boolean>;skip:()=>void;editing?:boolean}) {
  const [draft,setDraft]=useState<LearningProfile>(()=>initial??{degree:path?.mode==="degree"?path.program:path?.mode==="other"?"other":path?.mode==="self"?"not-enrolled":"",other:path?.mode==="other"?path.name:"",level:"",approach:path?.mode==="self"?"self":path?.mode==="degree"||path?.mode==="other"?"degree":"unsure",interests:[],goal:""})
  const [step,setStep]=useState(0),[search,setSearch]=useState("")
  const focus=useRef<HTMLHeadingElement>(null)
  const set=<K extends keyof LearningProfile>(key:K,value:LearningProfile[K])=>setDraft(v=>({...v,[key]:value}))
  const next=(n:number)=>{setStep(n);requestAnimationFrame(()=>focus.current?.focus())}
  const available=programs.filter(p=>`${p.title} ${p.keywords}`.toLowerCase().includes(search.trim().toLowerCase()))
  const chosen=programs.find(p=>p.id===draft.degree)?.title??(draft.degree==="other"?"Other degree":draft.degree==="not-enrolled"?"Not currently enrolled":"")
  const validDegree=Boolean(chosen)&&(draft.degree!=="other"||!!draft.other.trim())
  const steps=["Academic program","Learning preferences","Interests & goals"]
  return <section className="grid overflow-hidden rounded-2xl border border-line bg-surface lg:grid-cols-[.68fr_1.32fr]">
    <aside className="bg-night p-5 text-on-night sm:p-7"><span className="grid size-11 place-items-center rounded-lg bg-flare text-night"><Icon name="compass"/></span><p className={`${label} mt-5 text-flare`}>{editing?"LEARNER SETTINGS":"YOUR STARTING POINT"}</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight">Build a path that fits.</h2><p className="mt-2 text-sm leading-relaxed text-on-night">Use your background as a starting point. You can explore any career and change these answers without losing progress.</p><ol className="mt-5 grid gap-2">{steps.map((title,i)=><li key={title} aria-current={step===i?"step":undefined} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold ${step===i?"bg-flare text-night":"bg-graphite"}`}><span className="font-mono">0{i+1}</span> {title}</li>)}</ol></aside>
    <form className="min-w-0 space-y-4 p-5 sm:p-7" onSubmit={e=>{e.preventDefault();if(step<2){next(step+1);return}void save({...draft,other:draft.degree==="other"?draft.other.trim():""})}}>
      <p className={`${label} text-indigo-map`}>STEP {step+1} OF 3</p>
      <h2 tabIndex={-1} ref={focus} className="text-2xl font-extrabold tracking-tight">{["What is your degree or academic program?","How do you prefer to learn?","What would you like to work toward?"][step]}</h2>
      {step===0&&<>
        <label className={field}>Search academic programs<input className={input} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Try computer science, engineering, or design"/></label>
        <fieldset><legend className="mb-2 text-sm font-bold">{chosen?`Selected: ${chosen}`:"Choose an academic program"}</legend>
          <div className="grid max-h-64 gap-2 overflow-y-auto rounded-lg border border-line p-2 sm:grid-cols-2">{[...available.map(p=>[p.id,p.title]),["other","Other Degree"],["not-enrolled","Not Currently Enrolled in College"]].map(([id,title])=><label key={id} className="flex min-h-11 items-center gap-2 rounded-lg border border-line px-2 py-1.5 text-sm has-[:checked]:border-indigo-map has-[:checked]:bg-warm"><input type="radio" name="degree" value={id} className="shrink-0 accent-indigo-map" checked={draft.degree===id} onChange={()=>setDraft(prev=>({...prev,degree:id,approach:id==="not-enrolled"&&prev.approach==="degree"?"unsure":prev.approach}))}/>{title}</label>)}</div>
          {(loading||!available.length)&&<p role="status" className="mt-2 text-sm text-muted">{loading?"Loading academic programs…":search?"No listed programs match this search.":"The program list is unavailable; you can still select Other Degree or Not Currently Enrolled."}</p>}
        </fieldset>
        {draft.degree==="other"&&<label className={field}>Your degree or academic program<input className={input} value={draft.other} onChange={e=>set("other",e.target.value)} maxLength={100} required/></label>}
      </>}
      {step===1&&<><Select title="Current skill level (optional)" options={[["","Skip for now"],...levels.map(v=>[v,v] as const)]} value={draft.level} change={v=>set("level",v)}/><Select title={draft.degree==="not-enrolled"?"Preferred learning approach":"Preferred learning path"} options={Object.entries(approaches).filter(([id])=>draft.degree!=="not-enrolled"||id!=="degree")} value={draft.approach} change={v=>set("approach",v as LearningProfile["approach"])}/></>}
      {step===2&&<><fieldset><legend className="mb-2 text-sm font-bold">Career interests (optional)</legend><p className="mb-2 text-sm text-muted">Leave all unchecked to explore without choosing a field.</p><div className="grid gap-2 sm:grid-cols-2">{fields.map(f=><label key={f.id} className="flex min-h-11 items-center gap-2 rounded-lg border border-line px-2 py-1.5 text-sm has-[:checked]:bg-warm"><input type="checkbox" className="shrink-0 accent-indigo-map" checked={draft.interests.includes(f.id)} onChange={()=>set("interests",draft.interests.includes(f.id)?draft.interests.filter(v=>v!==f.id):[...draft.interests,f.id])}/>{f.name}</label>)}</div><button type="button" className={link} onClick={()=>set("interests",[])}>Explore without choosing a field</button></fieldset><Select title="Learning goal (optional)" options={[["","Skip for now"],...goals.map(v=>[v,v] as const)]} value={draft.goal} change={v=>set("goal",v)}/></>}
      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">{step>0&&<button type="button" className={secondary} disabled={busy} onClick={()=>next(step-1)}>Back</button>}<button type="submit" className={primary} disabled={busy||!validDegree}>{busy?"Saving…":step===2?editing?"Save learning preferences":"See my recommendations":"Continue"} <Icon name="arrow" size={16}/></button>{!editing&&<button type="button" className={`${link} px-2`} disabled={busy} onClick={skip}>Finish later</button>}</div>
    </form>
  </section>
}

export function ThemeControl({value,change}:{value:Theme;change:(v:Theme)=>void}) {
  return <fieldset><legend className="mb-2 text-sm font-extrabold">Appearance</legend><div className="flex flex-wrap gap-2">{themes.map(theme=><button type="button" key={theme} aria-pressed={value===theme} className={`${secondary} capitalize aria-pressed:border-indigo-map aria-pressed:bg-warm`} onClick={()=>change(theme)}>{theme}</button>)}</div><p className="mt-2 text-sm text-muted">System follows your device. Your account keeps your choice across devices.</p></fieldset>
}

export function AccountSettings({name,email,theme,busy,changeTheme,save,signOut,children}:{name:string;email:string;theme:Theme;busy:boolean;changeTheme:(v:Theme)=>void;save:(body:object)=>Promise<boolean>;signOut:()=>void;children:ReactNode}) {
  async function password(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form=e.currentTarget
    const data=new FormData(form)
    if(await save(Object.fromEntries(data)))form.reset()
  }
  return <>
    <Heading label="Your workspace / Preferences" title="Account settings">Manage your profile, learning preferences, and sign-in.</Heading>
    <div className="mb-5 grid gap-4 lg:grid-cols-2">
      <section className={panel}><p className={`${label} text-indigo-map`}>01 / PROFILE</p><h2 className="mt-2 mb-4 text-xl font-extrabold">Personal information</h2><form className="space-y-4" onSubmit={e=>{e.preventDefault();void save({fullName:new FormData(e.currentTarget).get("fullName")})}}><label className={field}>Full name<input name="fullName" className={input} autoComplete="name" defaultValue={name} minLength={2} maxLength={100} required/></label><label className={field}>Sign-in email<input className={input} value={email} readOnly/></label><p className="text-sm text-muted">The sign-in email can’t be changed here.</p><button className={primary} disabled={busy}>Save profile</button></form></section>
      <section className={panel}><p className={`${label} text-indigo-map`}>02 / DISPLAY</p><h2 className="mt-2 mb-4 text-xl font-extrabold">Make yourself comfortable</h2><ThemeControl value={theme} change={changeTheme}/></section>
    </div>
    <div className="mb-5">{children}</div>
    <section className={panel}><p className={`${label} text-indigo-map`}>04 / SECURITY</p><h2 className="mt-2 mb-3 text-xl font-extrabold">Password and session</h2><p className="mb-4 text-sm text-muted">To update your password, confirm your current one. Other sessions will be signed out.</p><form className="grid gap-4 sm:grid-cols-2" onSubmit={password}><div className="sm:col-span-2"><PasswordField name="currentPassword" title="Current password"/></div><PasswordField name="password" title="New password" fresh/><PasswordField name="confirmation" title="Confirm new password" fresh/><div className="flex flex-wrap gap-2 sm:col-span-2"><button className={primary} disabled={busy}>Update password</button><button type="button" className={secondary} disabled={busy} onClick={signOut}>Sign out</button></div></form></section>
  </>
}

export function Recommendations({learning,programs,roles,open,edit,browse}:{learning:LearningProfile;programs:Program[];roles:Role[];open:(r:Role)=>void;edit:()=>void;browse:()=>void}) {
  if(!roles.length)return null
  const program=programs.find(p=>p.id===learning.degree)
  const matches=new Set(program?.careers??[])
  const weight=(r:Role)=>(learning.interests.includes(r.f.id)?4:0)+(matches.has(r.catalogId??"")?learning.approach==="degree"?6:2:0)
  const ranked=[...roles].sort((a,b)=>weight(b)-weight(a))
  const suggestions=ranked.some(r=>weight(r)>0)?ranked.filter(r=>weight(r)>0).slice(0,3):fields.slice(0,3).flatMap(f=>ranked.find(r=>r.f.id===f.id)??[])
  const levelIndex=learning.level==="Advanced"?4:learning.level==="Intermediate"?2:0
  return <section className={`${panel} mb-6`} aria-labelledby="for-you"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className={`${label} text-indigo-map`}>YOUR LEARNING COMPASS</p><h2 id="for-you" className="mt-2 text-2xl font-extrabold tracking-tight">Recommended for you</h2><p className="mt-1 text-sm text-muted">{[program?.title||(learning.degree==="other"?learning.other:""),learning.level,learning.goal].filter(Boolean).join(" · ")||"A few starting points across the catalog."}</p></div><button className={secondary} onClick={edit}>Edit preferences</button></div>
    <div className="mt-4 grid gap-3 lg:grid-cols-3">{suggestions.map(r=>{const course=r.curriculum;const projectFocus=learning.goal===goals[2]||learning.goal===goals[3];const lesson=course?.steps[projectFocus?Math.min(5,levelIndex+1):levelIndex];const essential=requirements(r).filter(item=>item.priority==="Essential").slice(0,2);return <article key={r.id} className="flex min-w-0 flex-col gap-2 rounded-xl border border-line bg-paper p-4"><p className="text-sm font-bold text-indigo-map">{matches.has(r.catalogId??"")?"Degree match":learning.interests.includes(r.f.id)?"Interest match":r.f.name}</p><h3 className="text-lg font-extrabold">{r.title}</h3><p className="text-sm text-muted"><strong className="text-ink">Start with:</strong> {lesson?.topic??r.f.subjects[0]}</p>{!!essential.length&&<p className="text-sm text-muted"><strong className="text-ink">Essentials:</strong> {essential.map(s=>s.name).join(", ")}</p>}<p className="text-sm text-muted"><strong className="text-ink">Try building:</strong> {levelIndex===4?course?.project??r.f.project:lesson?.practice??r.f.project}</p><button className={`${link} mt-auto`} onClick={()=>open(r)}>Open roadmap →</button></article>})}</div><button className={`${link} mt-3`} onClick={browse}>Browse the full catalog →</button>
  </section>
}
