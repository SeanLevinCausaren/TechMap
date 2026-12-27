import { APIError, type Access, type CollectionConfig } from "payload"
import { validateJourney } from "@/lib/techmap"
import { readStoredPath, validStoredPath } from "@/lib/learning-path"
import { validLearningProfile, validName, validPassword, validTheme } from "@/lib/learner-profile"

const own: Access = ({req:{user}}) => user?.collection === "users" ? { id: { equals:user.id } } : false

export const Users: CollectionConfig = {
  slug:"users",
  auth:{ tokenExpiration: 60 * 60 * 24 * 7, useSessions:true, maxLoginAttempts:6, lockTime:10 * 60 * 1000 },
  admin:{ hidden:true },
  access:{
    admin:()=>false,
    create:({req})=>req.context.techmapSignup === true,
    read:own,
    update:own,
    delete:()=>false,
  },
  hooks:{beforeValidate:[async ({data,originalDoc,req,operation})=>{
    if(operation==="update"&&data?.email!==undefined&&data.email!==originalDoc?.email) throw new APIError("Changing the sign-in email is not enabled.",400)
    const learning=data?.learningProfile
    if(validLearningProfile(learning)&&learning.degree!=="other"&&learning.degree!=="not-enrolled"){
      const {totalDocs}=await req.payload.count({collection:"degree-programs",where:{id:{equals:learning.degree}},req,user:req.user,overrideAccess:false})
      if(!totalDocs) throw new APIError("That degree program is no longer available.",400)
    }
    const preference=readStoredPath(data?.learningPath)
    if(preference?.mode==="degree"){
      const {totalDocs}=await req.payload.count({collection:"degree-programs",where:{id:{equals:preference.program}},req,user:req.user,overrideAccess:false})
      if(!totalDocs) throw new APIError("That degree program is no longer available.",400)
    }
    if(data?.journey&&validateJourney(data.journey)){
      const past=validateJourney(originalDoc?.journey)?originalDoc.journey.saved:[]
      const ids=data.journey.saved.filter(id=>id.startsWith("catalog/")&&!past.includes(id)).map(id=>id.slice(8))
      if(ids.length){
        const {totalDocs}=await req.payload.count({collection:"career-roadmaps",where:{id:{in:ids}},req,user:req.user,overrideAccess:false})
        if(totalDocs!==ids.length) throw new APIError("One or more roadmaps are no longer available.",400)
      }
    }
    return data
  }],beforeOperation:[({args,operation,req})=>{
    if(operation==="update"||operation==="updateByID"){
      const data="data" in args ? args.data : undefined
      if(data&&"password" in data&&data.password!==undefined&&(!req.context.techmapPassword||!validPassword(data.password))) throw new APIError("Use the account security form to update your password.",400)
    }
    return args
  }]},
  fields:[{
    name:"fullName",type:"text",validate:(value:unknown)=>value==null||validName(value)||"Enter a valid full name.",
  },{
    name:"learningProfile",type:"json",access:{create:()=>false,update:({req})=>req.context.techmapProfile===true},
    validate:(value:unknown)=>value==null||validLearningProfile(value)||"Invalid learning preferences.",
  },{
    name:"appearance",type:"select",options:["system","light","dark"],access:{create:()=>false,update:({req})=>req.context.techmapProfile===true},
    validate:(value:unknown)=>value==null||validTheme(value)||"Invalid theme.",
  },{
    name:"journey",
    type:"json",
    access:{create:()=>false},
    validate:(value:unknown)=>value==null || validateJourney(value) || "Invalid learning journey.",
  },{
    name:"learningPath",type:"json",access:{create:()=>false},
    validate:(value:unknown)=>value==null||validStoredPath(value)||"Invalid learning path.",
  },{
    name:"learningActivity",type:"json",access:{create:()=>false,update:({req})=>req.context.techmapActivity===true},
  }],
}
