import type { CollectionConfig } from "payload"
import { catalogHooks } from "@/lib/catalog-cache"
import { editCatalog } from "./CareerRoadmaps"

export const DegreePrograms:CollectionConfig={
  slug:"degree-programs",
  admin:{group:"Career catalog",useAsTitle:"title",defaultColumns:["title","keywords","updatedAt"]},
  access:{read:()=>true,create:editCatalog,update:editCatalog,delete:editCatalog},
  hooks:catalogHooks,
  fields:[
    {name:"title",type:"text",required:true,maxLength:120},
    {name:"slug",type:"slug",useAsSlug:"title"},
    {name:"keywords",type:"text",maxLength:220,admin:{description:"Alternate titles and abbreviations students may search for."}},
    {name:"description",type:"textarea",required:true,maxLength:500},
    {name:"careers",type:"relationship",relationTo:"career-roadmaps",hasMany:true,required:true},
  ],
}
