import { guides, categories } from "./technical-guides"
import type { Role } from "./techmap"

export const priorities = ["Essential","Recommended","Optional","Advanced"] as const
export const sequence = ["Foundations","Core Skills","Intermediate Skills","Advanced Skills","Career Preparation"] as const
export type SkillStatus = "not-started" | "learning" | "completed"
export type SkillProgress = Record<string, SkillStatus>
export type Requirement = {
  id:string; name:string; category:string; description:string; purpose:string; importance:string;
  topics:string; example:string; prerequisites:string; ready:string; source?:string;
  stage:number; priority:typeof priorities[number]; difficulty:"Beginner"|"Intermediate"|"Advanced";
}

type Key = keyof typeof guides
type Pick = Key | `${Key}?` | `${Key}~` | `${Key}+`
type Path = [Pick[],Pick[],Pick[],Pick[]]
const tracks:Record<string,Path> = {
  software:[["programming","algorithms","os?"],["git","debug","test","oop"],["designcode","lifecycle","sql","relational","http?"],["architecture+","deploy?","securedev?"]],
  web:[["html","css","javascript"],["dom","http","git","accessibility"],["typescript?","test","securedev"],["deploy","observability~"]],
  ai:[["programming","python","stats","linear"],["numpy","pandas","notebook?","ml"],["sklearn","calculus?","deep","http?"],["mlops+","cloud?"]],
  data:[["spreadsheet","stats"],["sql","visual"],["relational","research?"],["pipeline~"]],
  "data-engineering":[["sql","relational"],["python","pipeline","git"],["postgres?","test"],["airflow?","spark~"]],
  cloud:[["networking","os","linux?"],["cloud","identity","shell?"],["aws?","observability","deploy"],["terraform?","kube~"]],
  security:[["networking","os","linux","windows?"],["identity","defense","risk"],["logs","incident","packet?"],["forensics+"]],
  cs:[["programming","algorithms"],["git","test","debug"],["os","research?"],["isa+"]],
  network:[["networking","os?"],["routing","packettracer?","packet?"],["defense","observability"],["shell~","cloud?"]],
  it:[["os","networking"],["support","identity"],["endpoint","planning?"],["risk?"]],
  hardware:[["circuits","linear?"],["test","spice?"],["kicad?","isa?"],["embedded+"]],
  embedded:[["circuits","programming","c"],["micro","git","debug"],["test","embedded"],["mqtt~"]],
  robotics:[["circuits?","linear","programming"],["control","python?","test"],["ros?","cpp?"],["robotics+"]],
  mobile:[["programming","mobile"],["git","debug","accessibility"],["test","http","sqlite?"],["deploy","observability~"]],
  design:[["interaction","ux"],["figma?","accessibility"],["planning?"],["designsystem+"]],
  game:[["game","programming?"],["git","test"],["unity?","unreal~"],["graphics+","behavior~"]],
  database:[["sql","relational","os?"],["postgres?","test"],["identity","dbops"],["mysql~","pipeline?"]],
  devops:[["os","networking","linux"],["shell","git","test"],["docker","actions?","cloud","observability"],["terraform?","kube+","deploy"]],
  special:[[],[],["test?"],["planning?"]],
}

// Role placements override the field defaults. A named vendor stack is usually
// recommended or optional; the portable concepts are the essential items.
const roleTracks:Record<string,string> = {
  "Software Engineer":"python? os / networking identity / postgres? mysql~ http / architecture+ deploy",
  "Software Developer":"python? / pytest? / relational / deploy?",
  "Application Developer":"python? / sqlite? / identity / deploy?",
  "QA Engineer":" / test / playwright? pytest~ / actions?",
  "Software Architect":"networking / http identity / architecture / observability+",
  "Web Developer":" / networking / react? node? sql mysql~ postgres? identity interaction? / express?",
  "Frontend Developer":" / interaction / react? playwright? / designsystem+",
  "Backend Developer":"networking / sql / node? express? postgres? identity / architecture+",
  "Full-Stack Developer":" / sql / react? node? express? postgres? identity / architecture+",
  "Web Application Engineer":" / interaction / react? playwright? identity / architecture+",
  "AI Engineer":"algorithms oop? / git calculus? / torch? / tensorflow~ nlp+ vision~ genai+ docker?",
  "AI Research Scientist":"calculus / research / torch? / genai~",
  "Machine Learning Engineer":"algorithms / git / docker? torch? / observability+",
  "Deep Learning Engineer":"calculus / / torch? / tensorflow~ vision~",
  "Natural Language Processing Engineer":" / / nlp torch? / genai+",
  "Computer Vision Engineer":" / / vision torch? / robotics~",
  "Machine Learning Operations Engineer":"os / git / docker actions? / kube+ observability",
  "Generative AI Engineer":" / nlp / genai / torch~",
  "Data Scientist":"python / pandas notebook? / ml sklearn? / research+",
  "Data Analyst":" / spreadsheet / bi? / python~",
  "Business Intelligence Analyst":" / relational / bi? dbt~ / observability~",
  "Data Visualization Specialist":"interaction / accessibility / vega? / designsystem~",
  "Research Analyst":" / r? / research notebook? / python~",
  "Data Engineer":" / / airflow? / spark+",
  "Big Data Engineer":" / / spark / kube~",
  "Extract, Transform and Load Developer":" / / dbt? airflow? / dbops~",
  "Analytics Engineer":" / / dbt? bi~ / observability?",
  "Cybersecurity Analyst":"windows http / crypto / / ",
  "Security Engineer":" / git / securedev / cloud?",
  "Security Operations Center Analyst":" / / logs / observability?",
  "Penetration Tester":" / scope / securedev / ",
  "Digital Forensics Analyst":" / / forensics / ",
  "Cloud Security Engineer":"networking / cloud defense identity / risk logs / terraform? forensics~",
  "Cloud Engineer":" / / docker? / ",
  "Cloud Architect":" / planning / architecture / dbops~",
  "Cloud Solutions Architect":" / planning / architecture / risk?",
  "Cloud Administrator":"windows? / endpoint / powershell~ / ",
  "Computer Scientist":"stats linear / python? / research / architecture~",
  "Algorithm Engineer":"linear? / python? cpp? / research / ",
  "Systems Programmer":"os / c linux / shell? / ",
  "Research Scientist":"stats / python? r? / notebook? research / ",
  "Network Engineer":" / / shell? / ",
  "Network Administrator":"windows? / support / endpoint / ",
  "Network Architect":" / planning / architecture / cloud",
  "Network Security Engineer":" / identity / logs / incident?",
  "IT Support Specialist":"windows / linux? / powershell~ / ",
  "Systems Administrator":"linux windows? / shell / powershell? observability / deploy?",
  "IT Specialist":"windows? / spreadsheet / powershell~ / ",
  "IT Manager":" / planning / spreadsheet / incident?",
  "IT Consultant":" / planning / cloud? / architecture~",
  "IT Auditor":" / risk identity / audit scope / ",
  "IT Project Manager":" / planning / spreadsheet? / deploy?",
  "Systems Analyst":" / planning / sql? / architecture?",
  "Technical Support Engineer":" / http / packet? / observability?",
  "Computer Engineer":" / c / micro / ",
  "Hardware Engineer":" / spice? / kicad? / ",
  "Computer Hardware Engineer":" / spice / kicad? / ",
  "Hardware Design Engineer":" / kicad / spice? / ",
  "Computer Architecture Engineer":" / hdl? / isa / ",
  "FPGA Engineer":" / hdl / isa? / ",
  "Semiconductor Engineer":"calculus / semiconductor spice / research / ",
  "Systems Engineer":" / planning / verification / architecture+",
  "Embedded Systems Engineer":"circuits / c micro / embedded / ",
  "Firmware Engineer":" / c micro / debug shell? / ",
  "Firmware Developer":" / micro / cpp~ / ",
  "Embedded Software Developer":" / cpp / os / ",
  "IoT Engineer":"networking / mqtt / identity / cloud?",
  "IoT Developer":"networking / mqtt / sqlite? / cloud~",
  "Robotics Engineer":"linear / control python? / micro ros? / robotics+",
  "Automation Engineer":" / control / plc micro? / embedded?",
  "Controls Engineer":"calculus / python? / notebook? / ",
  "Robotics Software Developer":" / cpp / ros / ",
  "Autonomous Systems Engineer":" / stats / ros vision? / ",
  "Android Developer":" / kotlin / android / ",
  "iOS Developer":" / swift / swiftui / ",
  "Flutter Developer":" / dart / flutter / ",
  "React Native Developer":"javascript / typescript react / rn / ",
  "Mobile Application Engineer":" / kotlin? swift? / android? swiftui? / architecture+",
  "User Interface Designer":"css~ / figma / designsystem? / ",
  "User Experience Designer":" / ux / accessibility / ",
  "Interaction Designer":" / figma / dom~ / ",
  "Product Designer":" / figma / product / ",
  "User Experience Researcher":"stats / ux spreadsheet? / research / ",
  "Game Developer":" / csharp? / unity? / deploy?",
  "Gameplay Programmer":" / csharp? cpp? / unity? / behavior+",
  "Game Designer":" / spreadsheet / interaction / product~",
  "Game AI Programmer":"algorithms / cpp? / behavior / robotics~",
  "Graphics Programmer":"linear / cpp / graphics / ",
  "Database Administrator":"linux? / shell? / dbops / observability?",
  "Database Developer":" / git / pipeline? / ",
  "Database Engineer":" / linux? / observability / ",
  "Database Architect":" / planning / architecture / ",
  "DevOps Engineer":" / / actions? / ",
  "Platform Engineer":" / planning / architecture / kube terraform?",
  "Site Reliability Engineer":"stats / / observability / architecture+",
  "Infrastructure Engineer":" / / terraform? / cloud",
  "Build and Release Engineer":" / / actions? / lifecycle",
  "Blockchain Developer":"programming relational / ledger solidity git / securedev / architecture+",
  "AR/VR Developer":"game linear / csharp? unity? / xr accessibility / graphics+",
  "Computer Graphics Engineer":"programming linear / cpp / graphics / research?",
  "Quantum Computing Researcher":"linear stats / python? quantum / notebook? research / ",
  "Bioinformatics Specialist":"stats / bio python? r? / notebook? research / pipeline?",
  "GIS Specialist":"spreadsheet / geo / sql postgis? visual / python~",
  "FinTech Engineer":"programming relational / finance python? sql / postgres? identity / risk?",
  "Technical Writer":" / markdown git / docs accessibility research? / lifecycle?",
  "Technical Product Manager":"interaction / product planning / stats visual? / architecture~",
}
// Overrides for titles that appear in more than one catalog field.
const variants:Record<string,string> = {
  "cs/software-engineer":"python? / oop designcode / relational sql http? / architecture+",
  "hardware/robotics-engineer":"linear / c micro control / ros? / robotics+",
}
const importanceByRole:Record<string,Partial<Record<Key,string>>> = {
  "Software Engineer":{
    algorithms:"The right collection or algorithm keeps everyday features, such as search and deduplication, responsive as data grows.",
    oop:"Many existing codebases use interfaces and classes; composition lets you change a notification or storage implementation without touching unrelated logic.",
    mysql:"Teams using MySQL expect application code to respect constraints and transactions, not just issue queries. PostgreSQL is an alternative learning stack.",
  },
  "AI Engineer":{
    torch:"PyTorch lets you adapt and evaluate a pretrained neural model when a conventional baseline misses important patterns.",
    sklearn:"A reproducible baseline gives you evidence that a neural model is worth its extra cost and complexity.",
    mlops:"A deployed model needs its expected input schema, evaluation results and artifact version to remain traceable when performance changes.",
  },
  "Web Developer":{
    dom:"When a control fails to update a page, you need to distinguish a missing event handler from incorrect rendering or a failed request.",
    accessibility:"Forms and navigation must work with a keyboard and assistive technology, not just look correct in a screenshot.",
    node:"If your project uses a JavaScript backend, Node.js lets you keep validation and data access on the server.",
  },
  "Cybersecurity Analyst":{
    logs:"Correlating events across accounts and devices helps distinguish a routine sign-in from a situation that needs escalation.",
    crypto:"Understanding certificate, transport and storage protections helps you assess which data could be affected during an incident.",
    risk:"The same advisory can be urgent or low priority depending on whether an affected asset is exposed and what it supports.",
  },
}

export function validSkillKey(key:string) {
  return Object.hasOwn(guides,key)||/^role-[1-5]$/.test(key)
}

export function requirements(role:Role):Requirement[] {
  const result = new Map<string,Requirement>()
  const add=(guide:Pick,stage:number)=>{
    const suffix=guide.slice(-1), key=guide.replace(/[?~+]$/,"") as Key
    if(!Object.hasOwn(guides,key)) return
    const [name,category,description,purpose,topics,example,prerequisites,ready,source]=guides[key]
    const priority=suffix==="?"?"Recommended":suffix==="~"?"Optional":suffix==="+"?"Advanced":"Essential"
    result.set(key,{id:key,name,category:categories[category],description,purpose,topics,example,prerequisites,ready,source,stage,priority,
      difficulty:stage>=3||suffix==="+"?"Advanced":stage===2?"Intermediate":"Beginner",
      importance:importanceByRole[role.title]?.[key]??`Apply this to ${role.title} work, such as ${role.curriculum?.steps[0]?.topic.toLowerCase()??role.f.name.toLowerCase()}. ${priority==="Essential"?"Practice the underlying skill before moving on.":category==="tool"||category==="platform"||category==="library"||category==="language"?"Check whether this stack matches your target team.":"Use this when your target projects call for it."}`,
    })
  }
  const practiceOnly = ["IT Manager","IT Consultant","IT Auditor","IT Project Manager","Technical Product Manager","Technical Writer","User Experience Researcher","Game Designer"].includes(role.title)
  const replacement = role.title==="Cloud Security Engineer"
  if(!replacement) (tracks[role.f.id]??tracks.special).forEach((keys,stage)=>keys.forEach(key=>{
    if(practiceOnly&&["test","programming?","git","unreal~","unity?","graphics+","behavior~","designsystem+","figma?","endpoint","support"].includes(key)&&role.title!=="Technical Writer") return
    if(role.title==="Penetration Tester"&&["packet?","forensics+","logs"].includes(key)) return
    if(role.f.id==="hardware"&&key==="embedded+"&&["FPGA Engineer","Semiconductor Engineer","Computer Hardware Engineer","Computer Architecture Engineer","Hardware Design Engineer","Hardware Engineer","Systems Engineer"].includes(role.title)) return
    add(key,stage)
  }))
  const custom = variants[role.id]??roleTracks[role.title]??""
  custom.split("/").slice(0,4).forEach((keys,stage)=>keys.trim().split(/\s+/).filter(Boolean).forEach(key=>add(key as Pick,stage)))
  add("career",4)
  const lessons=role.curriculum?.steps
  if(lessons?.[0]){
    const [foundation,core,intermediate,advanced,,portfolio]=lessons
    const context=[
      [foundation.topic,foundation,0],
      ["Core workflow",core,1],
      ["Integrate and verify",intermediate,2],
      ["Evaluate trade-offs",advanced,3],
      ["Portfolio demonstration",portfolio,4],
    ] as const
    context.forEach(([name,lesson,stage])=>{
      if(!lesson)return
      const example = lesson.practice
      result.set(`role-${stage+1}`,{
        id:`role-${stage+1}`,name,category:stage===0?categories.concept:stage===3?categories.advanced:categories.practice,
        description:lesson.explain,purpose:stage===4?"Make your work reviewable and reproducible.":`Practice a real ${role.title} workflow before you apply it at larger scale.`,
        importance:stage===4?role.curriculum!.outcomes:role.curriculum!.description,
        topics:stage===0?foundation.topic:stage===4?"Evidence; demo or case study; verification; limitations":`${foundation.topic}; expected behavior; verification and limitations`,
        example,prerequisites:stage===0?"None beyond basic computer use":`Work through the essential skills in ${sequence[stage-1]}.`,
        ready:stage===0?`Explain ${foundation.topic.toLowerCase()} and illustrate it with your own example.`:stage===4?"A reviewer can reproduce your result and see what you tested.":"Show the expected result, one failure case and evidence supporting your decisions.",
        stage,priority:stage===3?"Advanced":"Essential",difficulty:stage<2?"Beginner":stage===3?"Advanced":"Intermediate",
        source:stage===0?role.curriculum?.courseUrl:undefined,
      })
    })
  }
  return [...result.values()].sort((a,b)=>a.stage-b.stage||Number(!a.id.startsWith("role"))-Number(!b.id.startsWith("role")))
}

const projects:Record<string,string[]> = {
  "Software Engineer":["Build a terminal task list with input validation, a commit history and test cases.","Add durable storage and a documented JSON interface. Test duplicate and missing records.","Separate storage and reminder policy. Compare failure behavior before and after the refactor.","Deliver a tested task tracker with export, a rollback checklist and a short architecture decision record."],
  "Web Developer":["Create a semantic event listing that reflows at narrow widths. Check keyboard access.","Add client-side filtering, a JSON API and a data table for event dates. Handle loading and empty results.","Add tests for keyboard use and service errors; measure and improve a slow search.","Deploy an accessible event directory with reproducible setup, test results and documented stack choices."],
  "AI Engineer":["Build a labeled table of fictional support tickets and write label guidelines.","Build a scikit-learn baseline with a held-out split and document its confusion matrix.","Compare a neural or text-embedding approach against the baseline. Evaluate ambiguous cases and define escalation.","Ship a versioned ticket classifier with an API, a reproducible evaluation and a human-review fallback."],
  "Cybersecurity Analyst":["Create a timeline from synthetic sign-in and device logs, then explain normal and unusual events.","Correlate two synthetic log sources and prioritize alerts. Document false positives.","Run a tabletop response and compare two protective controls using synthetic follow-up events.","Write a defensive incident brief with evidence, a timeline, response decisions and a prioritized mitigation plan."],
}

export function practiceProject(role:Role,stage:number) {
  const custom=projects[role.title]
  if(stage===0) return custom?.[0]??role.curriculum?.steps[1]?.practice
  if(stage===1) return role.curriculum?.steps[2]?.practice
  if(stage===2) return custom?.[1]??`Extend this exercise: ${role.curriculum?.steps[1]?.practice??""} Add a changed input and show how you verified the output.`
  if(stage===3) return custom?.[2]??role.curriculum?.steps[3]?.practice
  if(stage===4) return custom?.[3]??role.curriculum?.project
}
