import type {Journey} from "./techmap"

export type Activity = {at:string; role:string; kind:"roadmap"|"skills"|"milestones"|"notes"}
const kinds:Activity["kind"][]=["roadmap","skills","milestones","notes"]

export function readActivity(value:unknown):Activity[] {
  if(!Array.isArray(value)) return []
  return value.filter((e):e is Activity=>Boolean(e&&typeof e==="object"&&typeof e.role==="string"&&e.role.length<=120&&kinds.includes(e.kind)&&typeof e.at==="string"&&Number.isFinite(Date.parse(e.at)))).slice(0,12)
}

export function nextActivity(before:Journey,after:Journey,previous:unknown):Activity[] {
  const at=new Date().toISOString()
  const entries:Activity[]=[]
  for(const role of after.saved){
    if(!before.saved.includes(role)) entries.push({at,role,kind:"roadmap"})
    const status=after.technical?.[role]
    if(status&&Object.entries(status).some(([key,value])=>(before.technical?.[role]?.[key]??"not-started")!==value)) entries.push({at,role,kind:"skills"})
    const completed=after.completed[role]
    if(completed&&(completed.length!==(before.completed[role]?.length??0)||completed.some(i=>!before.completed[role]?.includes(i)))) entries.push({at,role,kind:"milestones"})
    if(after.notes[role]!==undefined&&after.notes[role]!==before.notes[role]) entries.push({at,role,kind:"notes"})
  }
  return [...entries.reverse(),...readActivity(previous)].slice(0,12)
}
