import { unstable_cache } from "next/cache"
import { getAppPayload } from "@/lib/app-auth"
import { catalogTag } from "@/lib/catalog-cache"
import { fields, type Role } from "@/lib/techmap"
import type { Program } from "@/lib/learning-path"

async function fetchCatalog() {
  const payload=await getAppPayload()
  const loadCareers=(page:number)=>payload.find({collection:"career-roadmaps",sort:"title",depth:0,limit:100,page,overrideAccess:false})
  const loadPrograms=(page:number)=>payload.find({collection:"degree-programs",sort:"title",depth:0,limit:100,page,overrideAccess:false})
  const [careers,programs]=await Promise.all([loadCareers(1),loadPrograms(1)])
  const restCareers=await Promise.all(Array.from({length:careers.totalPages-1},(_,i)=>loadCareers(i+2)))
  const restPrograms=await Promise.all(Array.from({length:programs.totalPages-1},(_,i)=>loadPrograms(i+2)))
  return {
    roles:[...careers.docs,...restCareers.flatMap(x=>x.docs)].flatMap((doc):Role[]=>{
      const f=fields.find(field=>field.id===doc.field)
      if(!f||doc.steps.length!==7) return []
      return [{
        id:doc.legacyKey||`catalog/${doc.id}`,catalogId:doc.id,title:doc.title,f,
        curriculum:{
          description:doc.description,project:doc.project,outcomes:doc.outcomes,languages:doc.languages,tools:doc.tools,
          credentialNote:doc.credentialNote,courseTitle:doc.courseTitle,courseUrl:doc.courseUrl,credentials:doc.credentials,
          steps:doc.steps.map(({topic,explain,practice})=>({topic,explain,practice})),
        },
      }]
    }),
    programs:[...programs.docs,...restPrograms.flatMap(x=>x.docs)].map((p):Program=>({
      id:p.id,title:p.title,description:p.description,keywords:p.keywords??"",
      careers:(p.careers??[]).flatMap(x=>typeof x==="string"?[x]:x?.id?[x.id]:[]),
    })),
  }
}
const readCatalog=unstable_cache(fetchCatalog,["techmap-career-catalog-v1"],{tags:[catalogTag],revalidate:300})

export async function GET() {
  const headers={"Cache-Control":"no-store"}
  try {return Response.json(await (process.env.NODE_ENV==="development"?fetchCatalog():readCatalog()),{headers})}
  catch {return Response.json({error:"The career catalog is temporarily unavailable."},{status:503,headers})}
}
