import type {ReactNode} from "react"
import {Icon} from "./atlas"

export const wrap = "mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12"
export const primary = "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg bg-night px-5 text-sm font-extrabold text-on-night ring-1 ring-inset ring-input-line transition-colors hover:bg-graphite disabled:opacity-55"
export const secondary = "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg border border-line bg-white px-5 text-sm font-extrabold text-ink transition-colors hover:border-indigo-map hover:text-indigo-map disabled:opacity-55"
export const panel = "min-w-0 rounded-xl border border-line bg-white p-5 sm:p-6"
export const input = "min-h-11 min-w-0 w-full rounded-lg border border-input-line bg-white px-3.5 text-sm text-ink placeholder:text-muted"
export const label = "font-mono text-[12px] font-semibold tracking-[.12em] uppercase"

export function Brand({dark=false}:{dark?:boolean}) {
  return <><span className={`grid size-9 shrink-0 place-items-center rounded-lg ${dark?"bg-flare text-night":"bg-night text-flare"}`}><Icon name="route" size={20}/></span><span className={`font-display text-[21px] font-extrabold tracking-tight ${dark?"text-white":"text-ink"}`}>TechMap<span className={dark?"text-flare":"text-indigo-map"}>.</span></span></>
}

export function Eyebrow({children}:{children:ReactNode}) {
  return <div className={`${label} flex items-center gap-2.5 text-indigo-map`}><span className="h-px w-5 shrink-0 bg-current"/>{children}</div>
}

export function Heading({label,title,children}:{label:string;title:string;children?:ReactNode}) {
  return <header className="mb-8 border-b border-line pb-7"><Eyebrow>{label}</Eyebrow><h1 className="mt-3 max-w-4xl font-display text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.08] font-extrabold tracking-[-.055em] text-ink">{title}</h1>{children&&<div className="mt-3 max-w-2xl text-base leading-relaxed text-muted">{children}</div>}</header>
}

export function CatalogSkeleton() {
  return <div role="status" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><span className="sr-only">Loading career catalog</span>{[0,1,2].map(n=><div key={n} aria-hidden="true" className={`${panel} motion-safe:animate-pulse`}><div className="size-10 rounded-lg bg-line"/><div className="mt-5 h-5 w-2/3 rounded bg-line"/><div className="mt-3 h-3 rounded bg-paper"/><div className="mt-3 h-3 w-3/4 rounded bg-paper"/></div>)}</div>
}
