import { appAuth, getAppPayload } from "@/lib/app-auth"
import { emptyJourney, validateJourney } from "@/lib/techmap"
import { readStoredPath, storePath, validPath } from "@/lib/learning-path"
import { nextActivity, readActivity } from "@/lib/journey-activity"
import { browsingPath, record, validEmail, validLearningProfile, validName, validPassword, validTheme, type LearningProfile, type Theme } from "@/lib/learner-profile"

const json = (data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}})
const sameSite = (req:Request) => {
  const site=req.headers.get("sec-fetch-site")
  if(site) return site==="same-origin"
  const origin=req.headers.get("origin")
  return !origin || [new URL(req.url).origin,process.env.NEXT_PUBLIC_SITE_URL,process.env.FIGMA_PUBLIC_URL].includes(origin)
}
function profile(user:{email?:string|null;journey?:unknown;learningPath?:unknown;learningActivity?:unknown;fullName?:unknown;learningProfile?:unknown;appearance?:unknown}) {
  return {email:user.email,fullName:validName(user.fullName)?user.fullName:"",learning:validLearningProfile(user.learningProfile)?user.learningProfile:null,appearance:validTheme(user.appearance)?user.appearance:null,journey:validateJourney(user.journey)?user.journey:emptyJourney(),learningPath:readStoredPath(user.learningPath),activity:readActivity(user.learningActivity)}
}
async function readJson(req:Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json")) return null
  const reader=req.body?.getReader()
  if(!reader) return null
  const decoder=new TextDecoder()
  let size=0, text=""
  try {
    while(true) {
      const chunk=await reader.read()
      if(chunk.done) break
      size+=chunk.value.byteLength
      if(size>1_700_000) {await reader.cancel();return null}
      text+=decoder.decode(chunk.value,{stream:true})
    }
    return JSON.parse(text+decoder.decode())
  } catch {return null}
}
export async function GET() {
  try {
    const user=await appAuth.current()
    return json(user?profile(user):{})
  } catch {return json({error:"Could not check your session. Try again."},503)}
}
export async function POST(req:Request) {
  if(!sameSite(req)) return json({error:"Invalid origin."},403)
  const body=await readJson(req)
  if(!record(body)) return json({error:"Enter a valid email and password."},400)
  const {email,password,mode,fullName,confirmation,remember}=body
  const keys=Object.keys(body).sort().join(",")
  if(mode==="signup"){
    if(keys!=="confirmation,email,fullName,mode,password"||!validName(fullName))return json({error:"Enter your full name (2–100 characters)."},400)
    if(!validPassword(password))return json({error:"Use a password or passphrase with 12–128 characters."},400)
    if(password!==confirmation)return json({error:"The passwords don’t match."},400)
  }else if(mode!=="login"||(keys!=="email,mode,password"&&keys!=="email,mode,password,remember")||(remember!==undefined&&typeof remember!=="boolean")){
    return json({error:"Invalid sign-in request."},400)
  }
  if(!validEmail(email)||typeof password!=="string"||!password.length||password.length>128)return json({error:"Enter a valid email and password."},400)
  const normalized = email.trim().toLowerCase()
  try {
    if(mode==="signup"){
      const payload=await getAppPayload()
      const data={email:normalized,password,fullName:String(fullName).trim()}
      await payload.create({collection:"users",data,overrideAccess:false,context:{techmapSignup:true},depth:0})
    }
    const user=await appAuth.signIn(normalized,password,remember===true)
    return json(profile(user))
  } catch (error) {
    const status = (error as { status?: number } | null)?.status
    if(typeof status!=="number" || status>=500) return json({error:"Learner accounts are temporarily unavailable. You can still explore careers and roadmaps."},503)
    return json({error:mode==="signup"?"Couldn’t create the account. If you’ve already registered, try signing in.":"Couldn’t sign in. Check your details, or wait a few minutes before trying again."},mode==="signup"?400:401)
  }
}
export async function PUT(req:Request) {
  if(!sameSite(req)) return json({error:"Invalid origin."},403)
  const journey=await readJson(req)
  if(!validateJourney(journey)) return json({error:"Invalid learning journey."},400)
  try {
    const user=await appAuth.current()
    if(!user) return json({error:"Sign in again to save your progress."},401)
    const payload=await getAppPayload()
    const before=profile(user)
    const learningActivity=nextActivity(before.journey,journey,before.activity)
    const data={journey,learningActivity}
    const updated=await payload.update({collection:"users",id:user.id,data,context:{techmapActivity:true},user,overrideAccess:false,depth:0})
    return json(profile(updated))
  } catch(error) {
    return (error as {status?:number} | null)?.status===400
      ? json({error:"One or more selected roadmaps are no longer available."},400)
      : json({error:"Couldn’t save your journey. Try again."},503)
  }
}
export async function DELETE(req:Request) {
  if(!sameSite(req)) return json({error:"Invalid origin."},403)
  try {await appAuth.signOut();return json({})} catch {return json({error:"Couldn’t sign out. Try again."},503)}
}
export async function PATCH(req:Request) {
  if(!sameSite(req)) return json({error:"Invalid origin."},403)
  const preference=await readJson(req)
  if(!record(preference))return json({error:"Choose valid account preferences."},400)
  const keys=Object.keys(preference).sort().join(",")
  try {
    const user=await appAuth.current()
    if(!user) return json({error:"Sign in again to sync your learning path."},401)
    const payload=await getAppPayload()
    const {fullName,learning,appearance,currentPassword,password,confirmation}=preference
    let data:{learningPath?:ReturnType<typeof storePath>;learningProfile?:LearningProfile;appearance?:Theme;fullName?:string;password?:string}
    if(validPath(preference)){
      data={learningPath:storePath(preference)}
    }else if(keys==="learning"&&validLearningProfile(learning)){
      data={learningProfile:{...learning},learningPath:storePath(browsingPath(learning))}
    }else if(keys==="appearance"&&validTheme(appearance)){
      data={appearance}
    }else if(keys==="fullName"&&validName(fullName)){
      data={fullName:fullName.trim()}
    }else if(keys==="confirmation,currentPassword,password"&&validPassword(password)&&password===confirmation&&typeof currentPassword==="string"&&currentPassword.length>0&&currentPassword.length<=128){
      if(!user.email)return json({error:"This account can’t update its password."},400)
      try {await payload.login({collection:"users",data:{email:user.email,password:currentPassword},overrideAccess:false})}
      catch(error){const status=(error as {status?:number})?.status;if(!status||status>=500)throw error;return json({error:"The current password was not accepted."},401)}
      data={password}
    }else{
      return json({error:"Check the required fields. New passwords must match and contain 12–128 characters."},400)
    }
    const updated=await payload.update({collection:"users",id:user.id,data,user,overrideAccess:false,depth:0,context:{techmapProfile:true,techmapPassword:keys==="confirmation,currentPassword,password"}})
    return json(profile(updated))
  } catch(error) {
    return (error as {status?:number} | null)?.status===400
      ? json({error:"That program is no longer available. Choose another path."},400)
      : json({error:"Couldn’t save your account changes. Try again."},503)
  }
}
