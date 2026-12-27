import { validDocumentId, type LearningPath } from "./learning-path"
import { fields } from "./techmap"

export const levels = ["Complete Beginner","Beginner","Intermediate","Advanced"] as const
export const approaches = {degree:"Follow a Degree-Based Career Path",self:"Self-Learning Path",all:"Explore All Technology Careers",unsure:"Not Sure Yet"} as const
export const goals = ["Explore possible careers","Develop technical skills","Build projects and a portfolio","Prepare for an internship or entry-level role","Transition into a different technology career"] as const
export type Theme = "system" | "light" | "dark"
export type LearningProfile = {degree:string; other:string; level:string; approach:keyof typeof approaches; interests:string[]; goal:string}
export const validTheme = (value:unknown):value is Theme => value==="system"||value==="light"||value==="dark"
export const validName = (value:unknown):value is string => typeof value==="string"&&value.trim().length>=2&&value.trim().length<=100
export const validEmail = (value:unknown):value is string => typeof value==="string"&&value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
export const validPassword = (value:unknown):value is string => typeof value==="string"&&value.length>=12&&value.length<=128&&value.trim().length>=12
export const record = (value:unknown):value is Record<string,unknown> => !!value&&typeof value==="object"&&!Array.isArray(value)

export function validLearningProfile(value:unknown):value is LearningProfile {
  if(!record(value)||Object.keys(value).sort().join(",")!=="approach,degree,goal,interests,level,other")return false
  const {degree,other,level,approach,interests,goal}=value
  return validDocumentId(degree)&&typeof other==="string"&&other===other.trim()&&(degree==="other"?other.length>0&&other.length<=100:other==="")
    &&(level===""||levels.some(x=>x===level))&&(goal===""||goals.some(x=>x===goal))
    &&typeof approach==="string"&&Object.hasOwn(approaches,approach)&&(approach!=="degree"||degree!=="not-enrolled")
    &&Array.isArray(interests)&&interests.length<=fields.length&&new Set(interests).size===interests.length&&interests.every(id=>fields.some(f=>f.id===id))
}

export function browsingPath(p:LearningProfile):LearningPath {
  return p.approach==="degree" ? p.degree==="other"?{mode:"other",name:p.other}:{mode:"degree",program:p.degree} : {mode:p.approach==="self"?"self":"all"}
}
