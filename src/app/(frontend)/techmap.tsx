"use client"

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react"
import { Icon } from "./atlas"
import { emptyJourney, fields, popular, resources, roadmap, skills, stages, type Field, type Journey, type Role } from "@/lib/techmap"
import { credentials, validPath, type LearningPath, type Program } from "@/lib/learning-path"
import LearningPathPicker from "./learning-path-picker"
import TechnicalChecklist, { TechnicalJourney } from "./technical-checklist"
import {requirements, type SkillStatus} from "@/lib/technical-curriculum"
import type { Activity } from "@/lib/journey-activity"
import { HomeAtlas } from "./home-atlas"
import {Brand, CatalogSkeleton, Heading, input, label, panel, primary, secondary, wrap} from "./product-ui"
import { JourneyOverview } from "./journey-overview"
import { AccountSettings, AuthForm, LearningSetup, Recommendations, type AuthMode } from "./learner-account"
import { validTheme, type LearningProfile, type Theme } from "@/lib/learner-profile"

const nav = [["home","Home"],["careers","Explore Careers"],["roadmaps","Roadmaps"],["skills","Skills Library"],["resources","Resources"],["assessment","Assessment"]] as const
type View = typeof nav[number][0] | "journey" | "about" | "compare" | "guide" | "role" | "settings" | "onboarding"
const validViews = new Set<string>([...nav.map(x=>x[0]),"journey","about","compare","guide","role","settings","onboarding"])
type Session = {email?:string;fullName?:string;journey?:Journey;learningPath?:LearningPath|null;activity?:Activity[];learning?:LearningProfile|null;appearance?:Theme|null}

function applyTheme(theme:Theme) {
  document.documentElement.dataset.theme=theme
  try {localStorage.setItem("techmap-theme",theme)} catch {}
}
const quiz: [string,[string,string][]][] = [
  ["Which activity sounds most interesting?",[["software","Making an app that solves a problem"],["data","Finding a pattern in a messy spreadsheet"],["design","Redesigning something confusing"],["robotics","Building a device that moves"]]],
  ["Which hobby would you be most likely to try?",[["security","Reading about online safety"],["hardware","Assembling a small electronic kit"],["network","Setting up devices at home"],["design","Sketching an idea for a product"]]],
  ["How do you prefer to solve problems?",[["data","Look for patterns in the evidence"],["software","Break the problem into small steps"],["security","Work out what went wrong and how to prevent it"],["design","Watch someone try to use the current solution"]]],
  ["What would make you want to learn programming?",[["web","Seeing my code become an interactive page"],["data","Using code to analyze real data"],["robotics","Making a device react to its surroundings"],["design","I’d rather start with design tools"]]],
  ["Which use of math interests you most?",[["data","Finding out how reliable a prediction is"],["hardware","Understanding how a circuit works"],["robotics","Calculating where a moving object will go"],["design","Using proportions and spacing in a layout"]]],
  ["How do you feel about working with electronics?",[["hardware","I would like to learn how circuits work"],["robotics","I want to use sensors and motors"],["network","I’m more interested in how devices communicate"],["software","I’d prefer to work mainly on software"]]],
  ["Which data task would you try first?",[["data","Compare data and explain what changed"],["security","Spot an unusual pattern in activity logs"],["design","Group similar responses from interviews"],["cloud","Track whether an app stays available"]]],
  ["Where would you most like to use creativity?",[["design","Making a difficult task feel simple"],["web","Building an interactive browser experience"],["software","Finding an elegant solution in code"],["robotics","Making a machine move in a new way"]]],
  ["What interests you about networks and security?",[["network","Understanding how devices exchange information"],["security","Keeping accounts and information safe"],["cloud","Keeping online services available"],["design","Making privacy choices easier to understand"]]],
  ["Which working environment sounds appealing?",[["hardware","A lab with prototypes to test"],["design","A team that frequently talks with users"],["software","A team that builds and reviews software"],["data","A team investigating open-ended questions"]]],
]
const matchGroups:Record<string,string> = { web:"software", cloud:"network" }
const matchNames:Record<string,string> = {software:"Software & Application Development",data:"Data & Artificial Intelligence",network:"Infrastructure & Networking",security:"Cybersecurity",hardware:"Hardware & Computer Engineering",design:"UI/UX & Product Design",robotics:"Robotics & Emerging Technologies"}

function FieldTile({f,choose,index,count=f.roles.length}:{f:Field;choose:()=>void;index:number;count?:number}) {
  return <button onClick={choose} className="group flex min-h-[170px] flex-col items-start rounded-xl border border-line bg-white p-5 text-left transition-colors hover:border-indigo-map">
    <div className="flex w-full items-start justify-between gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-warm text-indigo-map"><Icon name={f.icon} size={20}/></span><span className="mt-1 font-mono text-[12px] tracking-wide text-muted">{String(index+1).padStart(2,"0")}</span></div>
    <h3 className="mt-3 text-[18px] leading-tight font-extrabold tracking-tight text-ink">{f.name}</h3>
    <p className="mt-1.5 text-sm leading-[1.5] text-muted">{f.description}</p>
    <span className="mt-auto flex w-full items-center justify-between gap-2 pt-3.5 text-sm font-bold text-indigo-map">{count} career paths <span className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"><Icon name="arrow" size={17}/></span></span>
  </button>
}
function Modal({title,close,children}:{title:string;close:()=>void;children:ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(()=>{const el=ref.current, trigger=document.activeElement; el?.showModal(); return ()=>{el?.close();if(trigger instanceof HTMLElement&&trigger.isConnected)trigger.focus({preventScroll:true})}},[])
  return <dialog ref={ref} aria-labelledby="modal-title" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}} className="fixed inset-0 m-auto max-h-[85vh] w-[calc(100%-32px)] max-w-xl overflow-y-auto rounded-2xl border border-line bg-paper p-0 text-ink shadow-2xl backdrop:bg-ink/45"><div className="p-5 sm:p-7"><div className="mb-5 flex items-center justify-between gap-3"><h2 id="modal-title" className="font-display text-2xl font-bold">{title}</h2><button className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-[#ede9e1]" onClick={close} aria-label="Close dialog"><Icon name="close"/></button></div>{children}</div></dialog>
}

export default function TechMap() {
  const [view,setView]=useState<View>("home"),[fieldId,setField]=useState("all"),[roleId,setRole]=useState(popular[0].id),[browseFields,setBrowseFields]=useState(false)
  const [menu,setMenu]=useState(false),[modal,setModal]=useState<"search"|"auth"|null>(null),[query,setQuery]=useState(""),[globalQuery,setGlobalQuery]=useState(""),[filter,setFilter]=useState("all")
  const [email,setEmail]=useState(""),[authMode,setAuthMode]=useState<AuthMode>("login"),[journey,setJourney]=useState<Journey>(emptyJourney)
  const [fullName,setFullName]=useState(""),[learning,setLearning]=useState<LearningProfile|null>(null),[theme,setTheme]=useState<Theme>("system")
  const appearanceWrites=useRef<Promise<unknown>>(Promise.resolve())
  const [notice,setNotice]=useState(""),[authError,setAuthError]=useState(""),[busy,setBusy]=useState(false),[signedInReady,setReady]=useState(false)
  const [activity,setActivity]=useState<Activity[]>([]),[note,setNote]=useState(""),[compare,setCompare]=useState([popular[0].id,popular[1].id]),[answers,setAnswers]=useState<string[]>([])
  const [targetStage,setTargetStage]=useState<number>(),[roleSection,setRoleSection]=useState<"checklist"|"milestones">("checklist")
  const [step,setStep]=useState(0)
  const [roles,setRoles]=useState<Role[]>([]),[programs,setPrograms]=useState<Program[]>([])
  const [catalogStatus,setCatalogStatus]=useState<"loading"|"ready"|"error">("loading")
  const [path,setPath]=useState<LearningPath|null>(null),[editingPath,setEditingPath]=useState(false),[pathReady,setPathReady]=useState(false)
  const [allOverride,setAllOverride]=useState(false)
  const [qualification,setQualification]=useState("all"),[sort,setSort]=useState("title"),[limit,setLimit]=useState(24)
  const matchedRole=roles.find(r=>r.id===roleId)
  const role:Role=matchedRole ?? popular[0]
  const active=roles.find(r=>r.id===journey.focusRole&&journey.saved.includes(r.id))??journey.saved.map(id=>roles.find(r=>r.id===id)).find(Boolean)
  const detail=role.curriculum ?? roadmap(role)
  const program=path?.mode==="degree"?programs.find(p=>p.id===path.program):undefined
  const restrict=view==="careers"&&path?.mode==="degree"&&!allOverride&&fieldId==="all"
  const pathLabel=path?.mode==="self"?"Self-Learning Path":path?.mode==="other"?path.name:path?.mode==="degree"?program?.title??"Academic program":"Explore All Technology Careers"
  const activeId=active?.id
  useEffect(()=>{setNote(activeId ? journey.notes[activeId] ?? "" : "")},[activeId,journey.notes])

  function syncRoute() {
    const [v,param] = window.location.hash.slice(1).split("?")
    const value = new URLSearchParams(param)
    setView(validViews.has(v)?v as View:"home")
    setField(value.get("field") ?? "all")
    setBrowseFields(value.get("browse")==="fields")
    setAllOverride(value.get("scope")==="all")
    setEditingPath(value.get("change")==="path")
    if(value.has("id")) setRole(value.get("id")!)
    setTargetStage(/^[0-4]$/.test(value.get("stage")??"")?Number(value.get("stage")):undefined)
    setRoleSection(value.get("section")==="milestones"?"milestones":"checklist")
    setFilter(value.get("filter") ?? "all"); setQuery(value.get("q") ?? "")
    setQualification("all");setSort("title")
    setMenu(false)
  }
  useEffect(()=>{
    syncRoute()
    const key=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();setGlobalQuery("");setModal("search")}}
    window.addEventListener("hashchange",syncRoute)
    window.addEventListener("keydown",key)
    return ()=>{window.removeEventListener("hashchange",syncRoute);window.removeEventListener("keydown",key)}
  },[])
  function loadCatalog(refresh=false,signal?:AbortSignal) {
    if(!refresh)setCatalogStatus("loading")
    fetch("/api/techmap-catalog",{cache:"no-store",signal}).then(r=>r.ok?r.json():Promise.reject()).then(data=>{
      setRoles(data.roles);setPrograms(data.programs);setCatalogStatus("ready")
    }).catch(()=>{if(!signal?.aborted)setCatalogStatus("error")})
  }
  function guestPath() {
    try {const p:unknown=JSON.parse(sessionStorage.getItem("techmap-learning-path")??"null");return validPath(p)?p:null} catch {return null}
  }
  function applySession(data:Session,syncAppearance=false) {
    setEmail(data.email ?? "");setJourney(data.journey ?? emptyJourney())
    setActivity(data.activity??[])
    setFullName(data.fullName??"");setLearning(data.learning??null)
    if(syncAppearance&&data.appearance){setTheme(data.appearance);applyTheme(data.appearance)}
    setPath(data.email?data.learningPath??null:guestPath())
  }
  useEffect(()=>{
    const controller=new AbortController()
    loadCatalog(true,controller.signal)
    return ()=>controller.abort()
  },[])
  useEffect(()=>{
    setPath(guestPath())
    const current=document.documentElement.dataset.theme
    if(validTheme(current))setTheme(current)
    fetch("/api/techmap-session",{cache:"no-store"}).then(r=>r.ok?r.json():Promise.reject()).then(data=>applySession(data,true)).catch(()=>setNotice("Could not check your session. Sign in to sync your journey.")).finally(()=>{setReady(true);setPathReady(true)})
  },[])
  function go(to:View, options:Record<string,string>={}) {
    const p=new URLSearchParams(options).toString()
    const url=to==="home"?window.location.pathname:`#${to}${p?`?${p}`:""}`
    window.history.pushState(null,"",url);syncRoute();setModal(null);setNotice("");window.scrollTo(0,0)
    requestAnimationFrame(()=>document.getElementById("main-content")?.focus({preventScroll:true}))
  }
  function openRole(r:Role) {go("role",{id:r.id})}
  function openTechnical(r:Role,stage?:number) {go("role",{id:r.id,...(stage===undefined?{}:{stage:String(stage)})})}
  function choose(id:string) {id==="start"?go("assessment"):go("careers",{field:id,scope:"all"})}
  function requireAccount() {setAuthError("");setAuthMode("login");setModal("auth")}
  async function api(method:string,body?:unknown) {
    const response=await fetch("/api/techmap-session",{method,cache:"no-store",...(body?{headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})})
    const data=await response.json()
    if(!response.ok) throw new Error(data.error ?? "We couldn’t complete that request. Try again.")
    return data
  }
  async function save(next:Journey, message:string) {
    if(!email){requireAccount();return}
    const previous=journey
    setJourney(next)
    setBusy(true);setNotice("")
    try {applySession(await api("PUT",next));setNotice(message)} catch(e) {setJourney(previous);setNotice((e as Error).message)} finally {setBusy(false)}
  }
  async function selectPath(next:LearningPath) {
    setBusy(true);setNotice("")
    try {
      if(email) {
        const data=await api("PATCH",next)
        setPath(data.learningPath)
      } else {
        try {sessionStorage.setItem("techmap-learning-path",JSON.stringify(next))} catch {}
        setPath(next)
      }
      go("careers",!editingPath&&fieldId!=="all"&&next.mode!=="degree"?{field:fieldId}:{})
      if(editingPath)setNotice("Learning path updated. Your saved progress is unchanged.")
    } catch(error) {setNotice((error as Error).message)}
    finally {setBusy(false)}
  }
  async function authenticate(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();setBusy(true);setAuthError("")
    const data=new FormData(e.currentTarget)
    if(authMode==="signup"&&data.get("password")!==data.get("confirmation")){setAuthError("The passwords don’t match.");setBusy(false);return}
    try {
      const base={mode:authMode,email:data.get("email"),password:data.get("password")}
      const session=await api("POST",authMode==="signup"?{...base,fullName:data.get("fullName"),confirmation:data.get("confirmation")}:{...base,remember:data.has("remember")})
      applySession(session,true)
      if(authMode==="signup")go("onboarding")
      else if(["home","onboarding"].includes(view))go("journey")
      else setModal(null)
      setNotice(authMode==="signup"?"Account created. Let’s set up your learning path.":"You’re signed in.")
    }
    catch(error){setAuthError((error as Error).message)}
    finally {setBusy(false)}
  }
  async function signOut() {
    setBusy(true)
    try {await appearanceWrites.current;await api("DELETE");applySession({});go("home");setNotice("Signed out.")} catch(error) {setNotice((error as Error).message)} finally {setBusy(false)}
  }
  async function saveSettings(data:object, message="Account settings saved.") {
    setBusy(true);setNotice("")
    try {applySession(await api("PATCH",data));setNotice(message);return true}
    catch(error){setNotice((error as Error).message);return false}
    finally{setBusy(false)}
  }
  async function changeTheme(next:Theme) {
    setTheme(next);applyTheme(next)
    if(email){
      appearanceWrites.current=appearanceWrites.current.then(()=>api("PATCH",{appearance:next})).catch(()=>{setNotice("Theme applied on this device, but couldn’t sync to your account.")})
    }
  }
  async function saveRole(id:string) {
    if(journey.saved.includes(id)){go("journey");return}
    await save({...journey,saved:[...journey.saved,id],focusRole:id},"Roadmap saved to your journey.")
  }
  function check(id:string,index:number) {
    const previous=journey.completed[id] ?? []
    void save({...journey,saved:journey.saved.includes(id)?journey.saved:[...journey.saved,id],completed:{...journey.completed,[id]:previous.includes(index)?previous.filter(x=>x!==index):[...previous,index]}},"Progress updated.")
  }
  function checkTechnical(id:string,key:string,status:SkillStatus) {
    // Payload merges nested JSON updates; store resets as a status, not an omitted key.
    const values={...journey.technical?.[id],[key]:status}
    void save({...journey,saved:journey.saved.includes(id)?journey.saved:[...journey.saved,id],technical:{...journey.technical,[id]:values}},"Checklist progress saved.")
  }
  function toggleResource(index:number) {
    const has=journey.bookmarks.includes(index)
    void save({...journey,bookmarks:has?journey.bookmarks.filter(x=>x!==index):[...journey.bookmarks,index]},has?"Bookmark removed.":"Resource bookmarked.")
  }
  const searchValue=query.trim().toLowerCase()
  const matches=(text:string)=>searchValue.split(/\s+/).every(word=>text.toLowerCase().includes(word))
  const globalValue=globalQuery.trim().toLowerCase()
  const matchesGlobal=(text:string)=>text.toLowerCase().includes(globalValue)
  const recommended = new Set(program?.careers??[])
  const roleIndex=useMemo(()=>new Map(roles.map(r=>[r.id,`${r.title} ${r.f.name} ${r.curriculum?.languages??""} ${r.curriculum?.tools??""} ${r.f.subjects.join(" ")} ${requirements(r).map(s=>s.name).join(" ")}`])),[roles])
  const shown=roles.filter(r=>(!restrict||recommended.has(r.catalogId??""))&&(fieldId==="all" || r.f.id===fieldId)&&(qualification==="all"||r.curriculum?.credentials.some(c=>c===qualification))&&matches(roleIndex.get(r.id)??r.title)).sort((a,b)=>sort==="reverse"?b.title.localeCompare(a.title):a.title.localeCompare(b.title))
  const [limitKey,setLimitKey]=useState("")
  const currentLimitKey=[view,fieldId,searchValue,qualification,sort,pathLabel,restrict].join("|")
  const displayLimit=limitKey===currentLimitKey?limit:24
  const groups=fields.map(f=>({f,items:shown.filter(r=>r.f.id===f.id)})).filter(g=>g.items.length)
  let remaining=displayLimit
  const careerGroups=groups.flatMap(({f,items})=>{const portion=items.slice(0,remaining);remaining-=portion.length;return portion.length?[{f,items:portion}]:[]})
  const visibleSkills=skills.filter(s=>(filter==="all"||s.category===filter)&&matches(`${s.name} ${s.description} ${s.category}`))
  const visibleResources=resources.map((r,i)=>({r,i})).filter(({r})=>(filter==="all"||r[2]===filter)&&matches(r.join(" ")))
  const quizCounts = Object.entries(answers.reduce<Record<string,number>>((acc,key)=>{const group=matchGroups[key]??key;return {...acc,[group]:(acc[group]??0)+1}},{})).sort((a,b)=>b[1]-a[1]).slice(0,3)
  const q=quiz[step]

  function credentialBadges(r:Role) {
    const labels=[...(recommended.has(r.catalogId??"")?["Degree-Related"]:[]),...(r.curriculum?.credentials??[]).map(x=>credentials[x])]
    return <div className="flex flex-wrap gap-1.5">{labels.map((label,i)=><span key={label} className={`rounded-md px-2 py-1 text-[12px] leading-snug font-semibold ${i===0?"bg-warm text-indigo-map":"bg-paper text-muted"}`}>{label}</span>)}</div>
  }
  function roleCard(r:Role) {
    const d=r.curriculum??roadmap(r)
    const first=r.curriculum?.steps[0]?.topic??r.f.subjects[0]
    const tools=(r.curriculum?.tools??r.f.tools).split(",").slice(0,2).join(", ")
    return <article key={r.id} className={`${panel} flex flex-col gap-3 transition-colors hover:border-[#aab5c5]`}><div className="flex items-start justify-between gap-3">
      <span className="grid size-10 place-items-center rounded-lg bg-warm text-indigo-map"><Icon name={r.f.icon}/></span>
      <button aria-label={`Compare ${r.title}`} title={`Compare ${r.title}`} onClick={()=>{setCompare([r.id, popular.find(x=>x.id!==r.id)!.id]);go("compare")}} className="grid size-11 place-items-center rounded-lg text-muted hover:bg-warm hover:text-indigo-map"><Icon name="layers" size={19}/></button>
    </div><div><p className={`${label} text-indigo-map`}>{r.f.name}</p><h3 className="mt-1 text-xl leading-tight font-extrabold tracking-tight">{r.title}</h3></div><p className="text-sm leading-relaxed text-muted">{d.description}</p><dl className="grid gap-1 text-sm"><div><dt className="inline font-bold">First skill: </dt><dd className="inline text-muted">{first}</dd></div><div><dt className="inline font-bold">Tools: </dt><dd className="inline text-muted">{tools}</dd></div></dl>{credentialBadges(r)}<div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 border-t border-line pt-1.5"><span className="text-sm text-muted">Beginner → advanced</span><button onClick={()=>openRole(r)} className="flex min-h-11 items-center gap-2 text-left text-sm font-extrabold text-indigo-map hover:underline">View roadmap <Icon name="arrow" size={16}/></button></div></article>
  }
  function resourceCard(index:number) {
    const [name,desc,category,level,cost,url]=resources[index]
    return <article key={name} className={`${panel} flex flex-col gap-3`}><div className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-xl bg-[#e9e5fb] text-indigo-map"><Icon name="book"/></span><button aria-pressed={journey.bookmarks.includes(index)} aria-label={`Bookmark ${name}`} onClick={()=>toggleResource(index)} disabled={busy} className={`grid size-11 place-items-center rounded-lg hover:bg-[#ece8ff] ${journey.bookmarks.includes(index)?"bg-[#ece8ff] text-indigo-map":"text-muted"}`}><Icon name="bookmark" size={19}/></button></div><p className="font-mono text-[12px] font-semibold text-indigo-map">{category.toUpperCase()}</p><h3 className="font-display text-2xl font-bold tracking-tight">{name}</h3><p className="text-sm leading-relaxed text-muted">{desc}</p><p className="text-sm font-medium text-muted">{level} · {cost}</p><a href={url} target="_blank" rel="noreferrer" className="mt-auto flex min-h-11 items-center gap-2 text-sm font-bold text-indigo-map hover:underline">Official resource <Icon name="diagonal" size={17}/></a></article>
  }
  function filterBar(label:string,opts:string[]) {
    return <div className="mb-6 flex flex-wrap gap-3"><input aria-label={`Search ${label}`} className={`${input} max-w-md`} placeholder={`Search ${label}…`} value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label={`Filter ${label}`} className={`${input} w-full sm:w-auto`} value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All categories</option>{opts.map(o=><option key={o}>{o}</option>)}</select></div>
  }

  return <div className="min-h-screen bg-paper text-ink">
    <header className="sticky top-0 z-20 border-b border-[#334256] bg-night text-white print:hidden">
      <div className="mx-auto flex min-h-[68px] w-full max-w-[1320px] items-center justify-between gap-2 px-3 sm:px-8 lg:px-12 xl:gap-5">
        <a href="/" onClick={e=>{e.preventDefault();go("home")}} className="flex min-h-11 shrink-0 items-center gap-1.5 min-[400px]:gap-2.5" aria-label="TechMap home"><Brand dark/></a>
        <nav aria-label="Main navigation" className="hidden h-[68px] items-center gap-5 xl:flex">{nav.filter(([id])=>id!=="home").map(([id,label])=>{const current=view===id||(id==="roadmaps"&&view==="role")||(id==="careers"&&view==="compare");return <a key={id} href={`#${id}`} onClick={e=>{e.preventDefault();go(id)}} aria-current={current?"page":undefined} className={`relative inline-flex min-h-11 items-center text-sm font-bold whitespace-nowrap hover:text-flare after:absolute after:inset-x-0 after:-bottom-3 after:h-0.5 after:origin-left after:bg-flare motion-safe:after:transition-transform ${current?"text-flare after:scale-x-100":"text-on-night after:scale-x-0 hover:after:scale-x-100"}`}>{label}</a>})}</nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button onClick={()=>{setGlobalQuery("");setModal("search")}} aria-label="Search TechMap" className="hidden size-11 place-items-center rounded-lg border border-[#4b586b] text-on-night hover:border-flare min-[400px]:grid"><Icon name="search" size={17}/></button>
          <button onClick={()=>void changeTheme((theme==="dark"||(theme==="system"&&matchMedia("(prefers-color-scheme: dark)").matches))?"light":"dark")} aria-label={`Switch color theme (current preference: ${theme})`} className="grid size-11 place-items-center rounded-lg border border-[#4b586b] text-flare hover:border-flare"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M20 15.1A8.8 8.8 0 0 1 8.9 4 8.8 8.8 0 1 0 20 15.1Z"/><path d="M16 3v5m-2.5-2.5h5"/></svg></button>
          <button onClick={()=>email?go("settings"):requireAccount()} aria-label={email?"Account settings":"Sign in"} disabled={!signedInReady} className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-[#4b586b] px-2 text-sm font-extrabold text-on-night hover:border-flare"><Icon name="user" size={18}/>{!email&&<span className="hidden whitespace-nowrap sm:inline">Sign in</span>}</button>
          <button onClick={()=>go("journey")} aria-current={view==="journey"?"page":undefined} className="hidden min-h-11 shrink-0 items-center gap-2 rounded-lg bg-flare px-3.5 text-sm font-extrabold whitespace-nowrap text-night transition-colors hover:bg-[#ffd1b1] sm:inline-flex"><Icon name="user" size={17}/> My Journey</button>
          <button onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-label={menu?"Close menu":"Open menu"} className="grid size-11 place-items-center rounded-lg border border-[#4b586b] xl:hidden"><Icon name={menu?"close":"menu"}/></button>
        </div>
      </div>
      {menu && <nav aria-label="Mobile navigation" className={`${wrap} grid grid-cols-2 gap-2 border-t border-[#4b586b] py-3 xl:hidden`}><button className="min-h-11 rounded-lg px-3 text-left text-sm font-bold hover:bg-graphite min-[400px]:hidden" onClick={()=>{setMenu(false);setGlobalQuery("");setModal("search")}}>Search TechMap</button>{[...nav,["journey","My Journey"],["about","About TechMap"]].map(([id,label])=><button key={id} onClick={()=>go(id as View)} aria-current={view===id?"page":undefined} className="min-h-11 rounded-lg px-3 text-left text-sm font-bold hover:bg-graphite aria-[current=page]:text-flare">{label}</button>)}</nav>}
    </header>
    {notice&&<div role="status" className="fixed right-4 bottom-4 z-30 flex max-w-[calc(100%-32px)] items-center gap-3 rounded-xl border border-line bg-night px-4 py-2 text-sm text-on-night shadow-lg">{notice}<button onClick={()=>setNotice("")} aria-label="Dismiss message" className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-white/15"><Icon name="close" size={16}/></button></div>}
    <main id="main-content" tabIndex={-1} className="outline-none">
      {view==="home" ? <HomeAtlas go={go} choose={choose} roles={roles} fieldTile={(f,i)=><FieldTile key={f.id} f={f} index={i} count={catalogStatus==="ready"?roles.filter(r=>r.f.id===f.id).length:undefined} choose={()=>choose(f.id)}/>} roleCard={roleCard} openRole={openRole} programCount={programs.length} ready={catalogStatus==="ready"}/> : <div key={view} className={`${wrap} min-h-[68vh] py-8 lg:py-12 motion-safe:animate-arrive`}>
        {(view==="settings"||view==="onboarding")&&(!email?<><Heading label="Private workspace" title="Your account">{signedInReady?"Sign in to open your profile and learning preferences.":"Checking your session…"}</Heading><button className={primary} onClick={requireAccount} disabled={!signedInReady}>Sign in or create an account</button></>:view==="settings"?<AccountSettings key={email} name={fullName} email={email} theme={theme} busy={busy} changeTheme={changeTheme} save={saveSettings} signOut={signOut}><LearningSetup initial={learning} path={path} programs={programs} loading={catalogStatus==="loading"} busy={busy} save={v=>saveSettings({learning:v},"Learning preferences saved. Your progress is unchanged.")} skip={()=>go("journey")} editing/></AccountSettings>:<><Heading label="Welcome to TechMap" title={fullName?`Welcome, ${fullName.split(/\s+/)[0]}.`:"Let’s find your starting point."}>Tell us a little about yourself so we can suggest careers, skills, and projects worth exploring.</Heading><LearningSetup initial={learning} path={path} programs={programs} loading={catalogStatus==="loading"} busy={busy} save={async v=>{const ok=await saveSettings({learning:v});if(ok)go("journey");return ok}} skip={()=>go("journey")}/></>)}
        {(view==="careers"||view==="roadmaps")&&<>
          <Heading label="01 / Explore the atlas" title={view==="careers"?"Explore careers.":"Career roadmaps."}>{view==="careers"?"Find out what tech professionals do, then open a roadmap or compare roles side by side.":"Start with the basics and work toward a portfolio project, one milestone at a time."}</Heading>
          {view==="careers"&&learning&&fieldId==="all"&&!allOverride&&!editingPath&&<Recommendations learning={learning} programs={programs} roles={roles} open={openRole} edit={()=>go("settings")} browse={()=>go("careers",{scope:"all"})}/>}
          {view==="careers"&&(!pathReady?<p role="status" className="text-sm text-muted">Checking your learning path…</p>:editingPath||(!path&&!allOverride)?<div className="mb-5"><LearningPathPicker programs={programs} save={selectPath} busy={busy} loading={catalogStatus==="loading"} error={catalogStatus==="error"} retry={()=>loadCatalog()} cancel={path?()=>{setEditingPath(false);go("careers")}:undefined}/><button className={`${secondary} mt-3`} onClick={()=>go("careers",{scope:"all"})}>Browse without choosing a path</button></div>:path?<>
            <section className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white px-5 py-4">
              <div className="min-w-0"><p className="font-mono text-[12px] font-semibold tracking-widest text-indigo-map">YOUR LEARNING PATH</p><h2 className="mt-1 break-words font-display text-xl font-bold">{pathLabel}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">{restrict?program?.description??"This program is no longer listed. Change your path or browse all careers.":path.mode==="self"?"All roles are open to explore. Some employers require a degree, credentials, or professional qualifications.":path.mode==="other"?"There’s no curated list for this program, so you’re seeing the full catalog.":path.mode==="degree"?"Browsing outside your degree recommendations. Your saved preference hasn’t changed.":"Showing all careers, without a degree filter."}</p>
              </div>
              <div className="flex flex-wrap gap-2"><button className={secondary} onClick={()=>email?go("settings"):setEditingPath(true)}>Change learning path</button>{path.mode==="degree"&&<button className={secondary} onClick={()=>go("careers",restrict?{scope:"all"}:{})}>{restrict?"Browse all careers":"Back to degree matches"}</button>}</div>
            </section>
            {restrict&&<p className="mb-5 text-sm text-muted">Related careers are starting points, not guarantees. Check each role’s training and qualification guidance.</p>}
          </>:null)}
          {(view==="roadmaps"||(pathReady&&(path||allOverride)&&!editingPath))&&<>
          <div className={`${panel} mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_auto] lg:items-end`}><label className="grid gap-1.5 text-sm font-bold">Search directory<span className="relative"><span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted"><Icon name="search" size={17}/></span><input className={`${input} pl-9`} aria-label="Search careers" placeholder="Role, skill, or tool" value={query} onChange={e=>setQuery(e.target.value)}/></span></label><label className="grid min-w-0 gap-1.5 text-sm font-bold">Technology field<select className={input} value={fieldId} onChange={e=>setField(e.target.value)}><option value="all">All fields</option>{fields.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label><label className="grid min-w-0 gap-1.5 text-sm font-bold">Qualification<select className={input} value={qualification} onChange={e=>setQualification(e.target.value)}><option value="all">All qualifications</option>{Object.entries(credentials).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><button className={`${secondary} min-h-11`} onClick={()=>go("compare")}><Icon name="layers" size={17}/> Compare careers</button></div>
          {catalogStatus==="loading"?<CatalogSkeleton/>:catalogStatus==="error"?<p className={panel}>The career catalog couldn’t load. <button className="min-h-11 font-bold text-indigo-map underline" onClick={()=>loadCatalog()}>Try again</button></p>:<>
            {fieldId==="all"&&!searchValue&&view==="careers"&&!restrict&&<details key={String(browseFields)} open={browseFields||undefined} className={`${panel} mb-6`}><summary className="min-h-11 py-2 text-base font-bold text-indigo-map">Browse all technology fields</summary><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{groups.map(({f,items},i)=><FieldTile key={f.id} f={f} count={items.length} index={i} choose={()=>{setField(f.id);}}/>)}</div></details>}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3"><p aria-live="polite" className="text-sm font-bold text-muted">{shown.length} {shown.length===1?"career":"careers"}{restrict?" related to your degree":""}</p><label className="flex items-center gap-2 text-sm font-bold">Sort<select className={`${input} w-auto`} value={sort} onChange={e=>setSort(e.target.value)}><option value="title">Title A–Z</option><option value="reverse">Title Z–A</option></select></label></div>
            <div className="space-y-7">{careerGroups.map(({f,items})=><section key={f.id} aria-label={f.name}><h2 className="mb-3 font-display text-2xl font-bold tracking-tight">{f.name}</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map(roleCard)}</div></section>)}</div>
            {shown.length>displayLimit&&<div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"><p className="text-sm text-muted">Showing {displayLimit} of {shown.length} careers</p><button className={secondary} onClick={()=>{setLimitKey(currentLimitKey);setLimit(displayLimit+24)}}>Show more careers <Icon name="arrow" size={16}/></button></div>}
            {!shown.length&&<div className={panel}><h2 className="text-lg font-extrabold">No careers match these filters</h2><p className="mt-2 text-sm text-muted">Clear the filters to start again{restrict?", or switch to the full catalog above":""}.</p><button className={`${secondary} mt-4`} onClick={()=>{setQuery("");setField("all");setQualification("all")}}>Clear filters</button></div>}
          </>}
          </>}
        </>}
        {view==="role"&&!matchedRole&&<><Heading label="Career roadmap" title={catalogStatus==="loading"?"Loading roadmap…":"Roadmap unavailable."}>{catalogStatus!=="loading"&&"This role may no longer be available, or the catalog couldn’t load."}</Heading><button className={secondary} onClick={()=>go("roadmaps")}>Browse roadmaps</button>{catalogStatus==="error"&&<button className={`${secondary} ml-2`} onClick={()=>loadCatalog()}>Try again</button>}</>}
        {view==="role"&&matchedRole&&<>
          <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-2 text-sm text-muted print:hidden"><button className="min-h-11 font-bold text-indigo-map hover:underline" onClick={()=>go("roadmaps")}>Roadmaps</button><span aria-hidden="true">/</span><button className="min-h-11 font-bold text-indigo-map hover:underline" onClick={()=>go("roadmaps",{field:role.f.id})}>{role.f.name}</button><span aria-hidden="true">/</span><span aria-current="page">{role.title}</span></nav>
          <Heading label={`Roadmap / ${role.f.name}`} title={role.title}>{detail.description}</Heading>
          <div className="mb-5">{credentialBadges(role)}<p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{role.curriculum?.credentialNote}</p></div>
          <div className="mb-7 flex flex-wrap gap-3 print:hidden"><button className={primary} disabled={busy} onClick={()=>saveRole(role.id)}><Icon name="bookmark" size={17}/>{journey.saved.includes(role.id)?"Open My Journey":"Save roadmap"}</button><button className={secondary} onClick={()=>window.print()}>Print roadmap</button><button className={secondary} onClick={()=>{setCompare([role.id,popular.find(x=>x.id!==role.id)!.id]);go("compare")}}>Compare careers</button></div>
          <nav aria-label="Roadmap sections" className="mb-5 flex flex-wrap gap-2 border-b border-line print:hidden">{(["checklist","milestones"] as const).map(value=><button key={value} aria-current={roleSection===value?"true":undefined} className="min-h-11 border-b-2 border-transparent px-3 text-sm font-extrabold text-muted hover:text-indigo-map aria-[current=true]:border-indigo-map aria-[current=true]:text-indigo-map" onClick={()=>setRoleSection(value)}>{value==="checklist"?"Technical checklist":"Milestones & resources"}</button>)}</nav>
          <div className={roleSection==="checklist"?"":"hidden print:block"}><TechnicalChecklist key={`${role.id}-${targetStage}`} initialStage={targetStage} role={role} progress={journey.technical?.[role.id]??{}} account={Boolean(email)} busy={busy||!signedInReady} onSave={(key,status)=>checkTechnical(role.id,key,status)} onSignIn={requireAccount}/></div>
          <section className={roleSection==="checklist"?"hidden print:block":""} aria-label="Roadmap milestones and resources"><h2 className="mb-4 font-display text-3xl font-bold tracking-tight">Roadmap milestones</h2>
          <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
            <section aria-label="Learning stages" className="space-y-3">{detail.steps.map((s,i)=><details key={i} open={i===0?true:undefined} className={panel}><summary className="min-h-11 font-display text-lg font-bold"><span className="mr-2 font-mono text-sm text-indigo-map">{String(i+1).padStart(2,"0")}</span>{stages[i]} <span className="ml-2 font-sans text-[12px] font-medium text-muted">{i<2?"Beginner":i<4?"Intermediate":i<6?"Advanced":"Career"}</span></summary><div className="mt-3 space-y-3 text-sm leading-relaxed"><h2 className="text-lg font-bold">{s.topic}</h2><p className="text-muted">{s.explain}</p><p><strong>Try it:</strong> {s.practice}</p>{i===0&&role.curriculum&&<a href={role.curriculum.courseUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 font-bold text-indigo-map hover:underline">{role.curriculum.courseTitle} <Icon name="diagonal" size={17}/></a>}<label className="flex min-h-11 items-center gap-2 font-semibold text-indigo-map print:hidden"><input type="checkbox" className="size-5 accent-indigo-map" disabled={busy} checked={(journey.completed[role.id]??[]).includes(i)} onChange={()=>check(role.id,i)}/> Mark this milestone complete</label></div></details>)}</section>
            <aside className="space-y-4">
              <div className={panel}><h2 className="font-display text-xl font-bold">Languages & tools</h2><p className="mt-3 text-sm leading-relaxed text-muted">{role.curriculum?.languages}</p><p className="mt-2 text-sm leading-relaxed text-muted">{role.curriculum?.tools}</p></div>
              <div className={panel}><h2 className="font-display text-xl font-bold">Portfolio project</h2><p className="mt-2 text-sm leading-relaxed text-muted">{detail.project}</p><p className="mt-2 text-sm leading-relaxed text-muted"><strong>Expected output:</strong> {role.curriculum?.outcomes}</p></div>
              <div className={panel}><h2 className="font-display text-xl font-bold">Ready to apply?</h2><p className="mt-2 text-sm leading-relaxed text-muted"><strong>Essential:</strong> Explain your work clearly, show reproducible practice, and describe how you tested it. <strong>Optional:</strong> Add a second project or specialization when it supports a role you want.</p><p className="mt-2 text-sm leading-relaxed text-muted">A common progression is junior contributor → independent practitioner → senior specialist. Titles, timelines, and promotion criteria vary by organization.</p></div>
              <div className={panel}><h2 className="font-display text-xl font-bold">Related paths</h2>{roles.filter(r=>r.f.id===role.f.id&&r.id!==role.id).slice(0,3).map(r=><button key={r.id} onClick={()=>openRole(r)} className="block min-h-11 text-left text-sm font-bold text-indigo-map hover:underline">{r.title} →</button>)}</div>
            </aside>
          </div></section>
        </>}
        {view==="skills"&&<>
          <Heading label="03 / Build your toolkit" title="Skills library.">Look up a language, concept, or tool without getting lost in technical jargon.</Heading>
          {filterBar("skills",[...new Set(skills.map(s=>s.category))])}
          <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">{visibleSkills.map(s=><details key={s.name} className={panel}><summary className="min-h-11 font-display text-xl font-bold">{s.name}</summary><p className="mt-2 text-sm leading-relaxed text-muted">{s.description}</p><p className="mt-3 text-sm leading-relaxed text-muted"><strong>How to start:</strong> Learn the basics of {s.category.toLowerCase()} first, then repeat one small example and explain the result in your own words.</p><a href={resources[s.resource][5]} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-indigo-map hover:underline">Browse related learning <Icon name="diagonal" size={17}/></a></details>)}</div>
          {!visibleSkills.length&&<p className={panel}>No matching skills. Try clearing your filters.</p>}
        </>}
        {view==="resources"&&<>
          <Heading label="04 / Keep learning" title="Learning resources.">Find official documentation, interactive tutorials, and free or paid training.</Heading>
          {filterBar("resources",[...new Set(resources.map(r=>r[2]))])}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visibleResources.map(({i})=>resourceCard(i))}</div>
          {!visibleResources.length&&<p className={panel}>No matching resources. Try another category or search.</p>}
        </>}
        {view==="assessment"&&<>
          <Heading label="Career compass / 10 questions" title="Find your starting point.">You don’t need experience in tech to answer these questions. Pick the option you’d most like to try.</Heading>
          <section className={`${panel} max-w-3xl`} aria-label="Career assessment">
            {q ? <><div className="mb-4 flex items-center justify-between text-sm font-semibold text-indigo-map"><span>Question {step+1} of {quiz.length}</span><span>{answers.length} answered</span></div>
              <progress className="mb-5 h-2 w-full accent-indigo-map" max={quiz.length} value={answers.length} aria-label="Assessment progress"/>
              <fieldset><legend className="mb-4 font-display text-2xl font-bold">{q[0]}</legend><div className="grid gap-2">{q[1].map(([key,label])=><label key={key} className={`flex min-h-12 items-center gap-3 rounded-xl border px-4 py-2 text-sm font-medium ${answers[step]===key?"border-indigo-map bg-[#ece8ff]":"border-line bg-white"}`}><input type="radio" name={`question-${step}`} checked={answers[step]===key} onChange={()=>setAnswers(previous=>{const next=[...previous];next[step]=key;return next})} className="size-4 accent-indigo-map"/>{label}</label>)}</div></fieldset>
              <div className="mt-5 flex justify-between gap-2"><button disabled={!step} className={secondary} onClick={()=>setStep(step-1)}>Back</button><button className={primary} disabled={!answers[step]} onClick={()=>setStep(step+1)}>{step===quiz.length-1?"See my results":"Next question"} <Icon name="arrow" size={16}/></button></div></> : <>
                <h2 className="font-display text-3xl font-bold">Fields worth exploring</h2><p className="my-3 text-sm leading-relaxed text-muted">These suggestions reflect the activities you selected. They’re a starting point for exploration, not a guaranteed career match.</p>
                <div className="space-y-3">{quizCounts.map(([id,score])=>{const f=fields.find(x=>x.id===id)!;return <article key={id} className="rounded-xl border border-line p-4"><h3 className="font-display text-xl font-bold">{matchNames[id]}</h3><p className="mt-2 text-sm text-muted">{score} of your choices pointed toward this area. {f.description}</p><p className="mt-2 text-sm text-muted">Try: {f.roles.slice(0,3).join(", ")}. Start with {f.subjects[0].toLowerCase()}.</p><button className="mt-1 min-h-11 font-bold text-indigo-map hover:underline" onClick={()=>choose(id)}>Explore this field →</button></article>})}</div>
                <button className={`${secondary} mt-5`} onClick={()=>{setAnswers([]);setStep(0)}}>Retake assessment</button>
              </>}
          </section>
        </>}
        {view==="compare"&&<>
          <Heading label="Side by side" title="Compare career paths.">Compare what you’ll do, learn, and build. Neither career is universally better.</Heading>
          {!roles.length&&<p role="status" className={panel}>{catalogStatus==="loading"?"Loading careers…":"No careers are available to compare."}</p>}
          <div className="grid gap-4 md:grid-cols-2">{compare.map((id,index)=>{const r=roles.find(x=>x.id===id)??roles[index];const d=r?.curriculum;if(!r||!d)return null;return <article className={panel} key={index}><label className="text-sm font-bold">Career {index+1}<select className={`${input} mt-2`} value={r.id} onChange={e=>setCompare(prev=>prev.map((v,i)=>i===index?e.target.value:v))}>{roles.map(x=><option key={x.id} value={x.id}>{x.title} — {x.f.name}</option>)}</select></label><div className="mt-3">{credentialBadges(r)}</div><dl className="mt-4 divide-y divide-line">{[["Responsibilities",d.description],["Educational foundations",d.steps[0].topic],["Core skills",d.steps.slice(1,3).map(s=>s.topic).join(", ")],["Languages",d.languages],["Tools",d.tools],["Typical project",d.project],["Qualification guidance",d.credentialNote],["Related specialties",roles.filter(x=>x.f.id===r.f.id&&x.id!==r.id).slice(0,3).map(x=>x.title).join(", ")]].map(([label,value])=><div key={label} className="py-3 text-sm"><dt className="font-bold">{label}</dt><dd className="mt-1 leading-relaxed text-muted">{value}</dd></div>)}</dl><button onClick={()=>openRole(r)} className={primary}>Open roadmap <Icon name="arrow" size={17}/></button></article>})}</div>
          {compare.length<4&&roles.some(r=>!compare.includes(r.id))&&<button className={`${secondary} mt-4`} onClick={()=>setCompare(prev=>{const candidate=roles.find(r=>!prev.includes(r.id));return candidate?[...prev,candidate.id]:prev})}>Add another career</button>}
          {compare.length>2&&<button className={`${secondary} mt-4 ml-2`} onClick={()=>setCompare(prev=>prev.slice(0,-1))}>Remove last career</button>}
        </>}
        {view==="journey"&&<>
          <Heading label="Learning workspace" title="My Journey">Track your progress, choose an active career, and pick up right where you left off.</Heading>
          <section className={`${panel} mb-5 flex flex-wrap items-center justify-between gap-3`}><div><p className="font-mono text-[12px] font-semibold tracking-widest text-indigo-map">LEARNING PREFERENCE</p><h2 className="mt-1 font-display text-xl font-bold">{path?pathLabel:"No learning path selected"}</h2><p className="mt-1 text-sm text-muted">Changing your preference won’t remove saved skills, roadmaps, notes, or milestones.</p></div><button className={secondary} onClick={()=>email?go(learning?"settings":"onboarding"):go("careers",{change:"path"})}>{path?"Change learning path":"Choose learning path"} <Icon name="arrow" size={17}/></button></section>
          {!email ? <div className="rounded-xl bg-night p-6 text-white sm:p-9"><p className={`${label} text-flare`}>YOUR PRIVATE WORKSPACE</p><h2 className="mt-3 text-2xl font-extrabold">{signedInReady?"Keep your progress in one place":"Checking your account…"}</h2><p className="mt-2 mb-5 max-w-xl text-sm leading-relaxed text-[#c3cddd]">Sign in to sync the roadmaps you save, the skills you practice, and the notes you write across devices.</p><button onClick={requireAccount} disabled={!signedInReady} className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-flare px-5 text-sm font-extrabold text-night hover:bg-[#ffd1b1] disabled:opacity-55">Sign in or create an account <Icon name="arrow" size={17}/></button></div> : <>
            <div className="mb-5 flex flex-wrap items-center gap-3"><span className="inline-flex items-center gap-2 break-all text-sm font-bold"><Icon name="user" size={18}/>{fullName||email}</span><button onClick={()=>go("settings")} className={secondary}>Account settings</button><button onClick={signOut} disabled={busy} className={secondary}>Sign out</button></div>
            {learning?<Recommendations learning={learning} programs={programs} roles={roles} open={openRole} edit={()=>go("settings")} browse={()=>go("careers",{scope:"all"})}/>:<section className={`${panel} mb-5`}><h2 className="text-xl font-extrabold">Make TechMap yours</h2><p className="mt-1 mb-3 text-sm text-muted">Get career and project suggestions based on your interests and experience.</p><button className={primary} onClick={()=>go("onboarding")}>Set up recommendations</button></section>}
            {!active && <div className={panel}><h2 className="font-display text-2xl font-bold">{journey.saved.length?"Saved roadmaps are unavailable":"No saved paths yet"}</h2><p className="mt-2 mb-4 text-sm text-muted">{journey.saved.length?"Your saved progress is still in your account. Open an available roadmap or try loading the catalog again.":"Open any roadmap and save it to start tracking your milestones."}</p><button className={primary} onClick={()=>go("roadmaps")}>Explore roadmaps</button></div>}
            <JourneyOverview role={active} roles={roles} journey={journey} activity={activity} open={openTechnical} nextRole={r=>{if(!busy&&r.id!==active?.id)void save({...journey,focusRole:r.id},"Active career updated.")}}/>
            {active&&<div className="grid gap-4 lg:grid-cols-2"><div className={panel}><h2 className="text-xl font-extrabold">Roadmap milestones</h2>
              <div className="my-4"><p className="text-sm font-bold">{Math.round((journey.completed[active.id]?.length??0)/7*100)}% complete · {journey.completed[active.id]?.length??0} of 7 milestones</p><progress aria-label="Roadmap progress" className="mt-2 h-2 w-full accent-indigo-map" value={journey.completed[active.id]?.length??0} max={7}/></div>
              <p className="mb-3 text-sm text-muted">Next: {stages.find((_,i)=>!(journey.completed[active.id]??[]).includes(i)) ?? "All milestones complete"}</p>
              {stages.map((label,i)=><label key={label} className="flex min-h-11 items-center gap-2 border-t border-line text-sm font-medium"><input type="checkbox" className="size-4 accent-indigo-map" disabled={busy} checked={(journey.completed[active.id]??[]).includes(i)} onChange={()=>check(active.id,i)}/>{label}</label>)}
              <button className={`${secondary} mt-4`} onClick={()=>go("role",{id:active.id,section:"milestones"})}>Open roadmap milestones</button>
            </div><form className={panel} onSubmit={e=>{e.preventDefault();void save({...journey,notes:{...journey.notes,[active.id]:note}},"Notes saved.")}}><label className="font-display text-2xl font-bold">Personal notes<textarea className={`${input} mt-3 block min-h-36 py-3 font-sans font-normal`} maxLength={4000} value={note} onChange={e=>setNote(e.target.value)} placeholder="What did you learn? What will you try next?"/></label><button disabled={busy} className={`${primary} mt-3`}>Save notes</button></form></div>}
            {active&&<TechnicalJourney role={active} progress={journey.technical?.[active.id]??{}} open={()=>openTechnical(active)}/>}
            <h2 className="mt-9 mb-4 font-display text-3xl font-bold">Bookmarked resources.</h2>{journey.bookmarks.length?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{journey.bookmarks.map(resourceCard)}</div>:<p className="text-sm text-muted">Bookmark resources from the directory to find them here.</p>}
          </>}
        </>}
        {(view==="guide"||view==="about")&&<>
          <Heading label={view==="guide"?"Beginner’s guide":"About TechMap"} title={view==="guide"?"You can start from zero.":"Your future starts with a map."}>{view==="guide"?"You don’t need to learn everything at once. Pick one activity and give yourself time to try it.":"TechMap helps students, career changers, and professionals understand technology roles and decide what to practice next."}</Heading>
          <div className="grid gap-4 md:grid-cols-3">{(view==="guide"?[["Notice what you enjoy","Try describing what you already like: helping people, organizing information, designing visuals, or solving puzzles."],["Try one small task","Make a simple web page, chart a small set of data, or sketch how to improve a confusing screen. Write down what surprised you."],["Choose a next step","Start a roadmap only after trying the basics. Save your work so you can see how much you’ve learned."]]:[["Find your path","Explore what people do before choosing a title."],["Build your skills","Follow structured milestones and practice with projects."],["Shape your future","Use your notes and portfolio when you’re ready to apply. TechMap doesn’t guarantee job offers or salaries."]]).map(([title,text])=><article key={title} className={panel}><h2 className="font-display text-2xl font-bold">{title}</h2><p className="mt-3 text-sm leading-relaxed text-muted">{text}</p></article>)}</div>
          <button className={`${primary} mt-6`} onClick={()=>go("assessment")}>Try the career assessment <Icon name="arrow" size={18}/></button>
        </>}
      </div>}
    </main>
    <footer className="border-t border-[#344257] bg-night text-white print:hidden"><div className={`${wrap} grid gap-6 py-9 sm:grid-cols-[1.15fr_1fr_1fr]`}><div><a href="/" className="inline-flex min-h-11 items-center gap-2.5" onClick={e=>{e.preventDefault();go("home")}}><Brand dark/></a><p className="mt-2 max-w-xs text-sm leading-relaxed text-[#c3cddd]">A practical guide to discovering, learning, and building a career in technology.</p></div>{[["Explore",[["careers","Career directory"],["compare","Compare careers"],["assessment","Career assessment"]]],["Learn",[["roadmaps","Learning roadmaps"],["resources","Resource library"],["guide","Beginner’s guide"],["about","About TechMap"]]]].map(([group,links])=><nav key={group as string} aria-label={`${group} footer navigation`}><h2 className={`${label} text-flare`}>{group}</h2>{(links as string[][]).map(([id,text])=><a href={`#${id}`} key={id} className="flex min-h-11 w-fit items-center text-sm font-bold text-[#c3cddd] hover:text-white hover:underline" onClick={e=>{e.preventDefault();go(id as View)}}>{text}</a>)}</nav>)}</div></footer>
    {modal==="search"&&<Modal title="Search TechMap" close={()=>setModal(null)}><input autoFocus className={input} placeholder="Search for Python, web development…" aria-label="Search careers, skills, and resources" value={globalQuery} onChange={e=>setGlobalQuery(e.target.value)}/><div className="mt-4 space-y-1">{(globalValue ? [
      ...fields.filter(f=>matchesGlobal(f.name)).slice(0,3).map(f=>({title:f.name,type:"Field",go:()=>choose(f.id)})),
      ...roles.filter(r=>matchesGlobal(r.title)).slice(0,4).map(r=>({key:r.id,title:r.title,type:"Career",go:()=>openRole(r)})),
      ...skills.filter(s=>matchesGlobal(s.name)).slice(0,4).map(s=>({title:s.name,type:"Skill",go:()=>go("skills",{q:s.name})})),
      ...resources.filter(r=>matchesGlobal(r[0])||matchesGlobal(r[1])).slice(0,3).map(r=>({title:r[0],type:"Resource",go:()=>go("resources",{q:r[0]})})),
    ] : [{title:"Explore all careers",type:"Directory",go:()=>go("careers",{scope:"all"})},{title:"Browse the skills library",type:"Skills",go:()=>go("skills")},{title:"Find learning resources",type:"Resources",go:()=>go("resources")}]).map(item=><button className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3 text-left text-sm font-semibold hover:bg-[#ece8ff]" key={`${item.type}${item.title}${"key" in item?item.key:""}`} onClick={item.go}>{item.title}<span className="font-mono text-[12px] text-muted">{item.type}</span></button>)}
      {globalValue&&!fields.some(f=>matchesGlobal(f.name))&&!roles.some(r=>matchesGlobal(r.title))&&!skills.some(s=>matchesGlobal(s.name))&&!resources.some(r=>matchesGlobal(r[0])||matchesGlobal(r[1]))&&<p className="px-3 py-2 text-sm text-muted">No results. Try a field, role, or tool name.</p>}</div></Modal>}
    {modal==="auth"&&<Modal title={authMode==="signup"?"Create a TechMap account":authMode==="forgot"?"Recover your account":"Sign in to TechMap"} close={()=>setModal(null)}><AuthForm mode={authMode} change={v=>{setAuthError("");setAuthMode(v)}} submit={authenticate} busy={busy} error={authError}/></Modal>}
  </div>
}
