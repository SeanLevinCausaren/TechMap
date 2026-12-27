import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from "payload"

export const catalogTag = "techmap-career-catalog"

async function invalidate() {
  try {
    const {revalidateTag}=await import("next/cache")
    // All degree and role details are selected from one cached catalog.
    revalidateTag(catalogTag,{expire:0})
  } catch(error) {
    // CLI mutations do not have a Next request context.
    if(!(error instanceof Error) || !error.message.includes("static generation store")) throw error
  }
}
const afterChange:CollectionAfterChangeHook=async ({doc})=>{await invalidate();return doc}
const afterDelete:CollectionAfterDeleteHook=async ({doc})=>{await invalidate();return doc}
export const catalogHooks={afterChange:[afterChange],afterDelete:[afterDelete]}
