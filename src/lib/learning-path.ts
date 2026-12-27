export const credentials = {
  independent: "Open to Self-Learners",
  specialization: "Additional Specialization Required",
  graduate: "Advanced Education May Be Required",
  certification: "Professional Certification Recommended",
} as const
export type Credential = keyof typeof credentials
export type LearningPath = { mode:"all"|"self" } | { mode:"degree"; program:string } | { mode:"other"; name:string }
export type Program = { id:string; title:string; keywords:string; description:string; careers:string[] }
export type Lesson = { topic:string; explain:string; practice:string }
export type Curriculum = {
  description:string; project:string; outcomes:string; languages:string; tools:string;
  credentialNote:string; courseTitle:string; courseUrl:string; credentials:Credential[]; steps:Lesson[]
}
export const validDocumentId = (id:unknown):id is string => typeof id==="string" && /^[a-zA-Z0-9_-]{1,100}$/.test(id)
export function validPath(value:unknown):value is LearningPath {
  if(!value || typeof value!=="object" || Array.isArray(value)) return false
  const p=value as LearningPath, shape=Object.keys(p).sort().join(",")
  if(p.mode==="all" || p.mode==="self") return shape==="mode"
  if(p.mode==="degree") return shape==="mode,program"&&validDocumentId(p.program)
  return p.mode==="other"&&shape==="mode,name"&&typeof p.name==="string"&&p.name.trim()===p.name&&p.name.length>=1&&p.name.length<=100
}

export function readStoredPath(value:unknown):LearningPath|null {
  if(validPath(value))return value
  if(!value||typeof value!=="object"||Array.isArray(value))return null
  const p=value as Record<string,unknown>
  const candidate = p.mode==="degree"?{mode:p.mode,program:p.program}:p.mode==="other"?{mode:p.mode,name:p.name}:{mode:p.mode}
  return validPath(candidate)?candidate:null
}

export function storePath(p:LearningPath) {
  return {mode:p.mode,program:p.mode==="degree"?p.program:null,name:p.mode==="other"?p.name:null}
}

export function validStoredPath(value:unknown) {
  if(validPath(value))return true
  const p=readStoredPath(value)
  if(!p||Object.keys(value as object).sort().join(",")!=="mode,name,program")return false
  const expected=storePath(p)
  const actual=value as ReturnType<typeof storePath>
  return expected.program===actual.program&&expected.name===actual.name
}
