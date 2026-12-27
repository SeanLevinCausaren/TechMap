import "server-only"
import { cookies } from "next/headers"
import { createPayloadRequest, getPayload, logoutOperation } from "payload"
import config from "../payload.config"

const cookieName = "app-session"
export const getAppPayload = () => getPayload({config})

export function createAppAuth(collection: "users") {
  async function current() {
    const token = (await cookies()).get(cookieName)?.value
    if(!token) return null
    const payload = await getAppPayload()
    const {user} = await payload.auth({headers:new Headers({Authorization:`JWT ${token}`})})
    return user?.collection===collection ? user : null
  }
  async function signIn(email:string,password:string,remember=false) {
    const payload = await getAppPayload()
    const result = await payload.login({collection,data:{email,password},overrideAccess:false})
    if(!result.token || !result.exp || !result.user || result.user.collection!==collection) throw new Error("No active session returned")
    ;(await cookies()).set(cookieName,result.token,{
      httpOnly:true,secure:process.env.NODE_ENV==="production"||process.env.FIGMA_PUBLIC_URL?.startsWith("https://")===true,
      sameSite:"lax",path:"/",...(remember?{expires:new Date(result.exp*1000)}:{}),
    })
    return result.user
  }
  async function signOut() {
    const user = await current()
    if(user) {
      const payload = await getAppPayload()
      const req = await createPayloadRequest({payload,user})
      await logoutOperation({req,collection:payload.collections[collection]})
    }
    ;(await cookies()).delete(cookieName)
  }
  return {current,signIn,signOut}
}

export const appAuth = createAppAuth("users")
