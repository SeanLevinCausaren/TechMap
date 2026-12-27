import type { Access, CollectionConfig } from "payload"
import { fields, roles } from "@/lib/techmap"
import { credentials } from "@/lib/learning-path"
import { catalogHooks } from "@/lib/catalog-cache"

export const editCatalog:Access=({req})=>req.user?.collection==="admins"
export const CareerRoadmaps:CollectionConfig={
  slug:"career-roadmaps",
  admin:{group:"Career catalog",useAsTitle:"title",defaultColumns:["title","field","updatedAt"]},
  access:{read:()=>true,create:editCatalog,update:editCatalog,delete:editCatalog},
  hooks:catalogHooks,
  fields:[
    {name:"title",type:"text",required:true,maxLength:120},
    {name:"slug",type:"slug",useAsSlug:"title"},
    {name:"legacyKey",type:"text",unique:true,index:true,access:{update:()=>false},admin:{readOnly:true,position:"sidebar",description:"Preserves previously saved roadmaps."},validate:(key:unknown)=>key==null||key===""||roles.some(r=>r.id===key)||"Unknown legacy roadmap."},
    {name:"field",type:"select",options:fields.map(f=>({value:f.id,label:f.name})),required:true,admin:{position:"sidebar"}},
    {name:"description",type:"textarea",required:true,maxLength:500},
    {name:"credentials",type:"select",hasMany:true,required:true,options:Object.entries(credentials).map(([value,label])=>({value,label}))},
    {name:"credentialNote",type:"textarea",required:true,maxLength:650},
    {name:"languages",type:"text",required:true,maxLength:240},
    {name:"tools",type:"text",required:true,maxLength:240},
    {name:"courseTitle",type:"text",required:true,maxLength:100},
    {name:"courseUrl",type:"text",required:true,validate:(value:unknown)=>{
      try {if(typeof value==="string"&&new URL(value).protocol==="https:") return true} catch {}
      return "Use an official HTTPS learning-resource link."
    }},
    {name:"project",type:"textarea",required:true,maxLength:750},
    {name:"outcomes",type:"textarea",required:true,maxLength:650,admin:{description:"Portfolio output and the employer-facing skills it demonstrates."}},
    {name:"steps",type:"array",minRows:7,maxRows:7,required:true,admin:{description:"In order: foundations, core skills, intermediate, advanced, specialization, project, and career preparation."},fields:[
      {name:"topic",type:"text",required:true,maxLength:140},
      {name:"explain",type:"textarea",required:true,maxLength:1200},
      {name:"practice",type:"textarea",required:true,maxLength:1000},
    ]},
  ],
}
