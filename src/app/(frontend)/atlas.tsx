import type { ReactNode } from "react"

const drawings: Record<string, ReactNode> = {
  map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/></>,
  route: <><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7.5 18H16a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8.5"/></>,
  compass: <><circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6z"/></>,
  code: <><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-14-2 16"/></>,
  brain: <><path d="M12 5a3 3 0 0 0-5.8-1A4 4 0 0 0 4 10a4 4 0 0 0 1 7 3.5 3.5 0 0 0 7 1m0-13a3 3 0 0 1 5.8-1A4 4 0 0 1 20 10a4 4 0 0 1-1 7 3.5 3.5 0 0 1-7 1V5M7 9c0 2 2 3 3 3m7-3c0 2-2 3-3 3"/></>,
  shield: <><path d="M12 2 3.5 6v5c0 5 3.5 8.5 8.5 11 5-2.5 8.5-6 8.5-11V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></>,
  pen: <><path d="m4 20 2-8 10-9 5 5-9 10-8 2 6-6m4-9 5 5"/><circle cx="11" cy="13" r="1"/></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  layers: <><path d="m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5"/></>,
  cloud: <path d="M6.5 18a4.5 4.5 0 1 1 .7-9 6 6 0 0 1 11.6.8 4.1 4.1 0 0 1-.9 8.2z"/>,
  chip: <><rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  diagonal: <path d="M6 18 18 6M8 6h10v10"/>,
  spark: <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>,
  book: <><path d="M12 6c-3-3-7-3-10-2v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2zm0 0v15"/></>,
  user: <><circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2c0-3 3-5 8-5s8 2 8 5v2"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  menu: <path d="M3 6h18M3 12h18M3 18h18"/>,
  check: <path d="m4 12 5 5L20 6"/>,
  bookmark: <path d="M6 3h12v18l-6-4-6 4z"/>,
}

export function Icon({ name, size = 20 }: {name: string; size?: number}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{drawings[name] ?? drawings.grid}</svg>
}

