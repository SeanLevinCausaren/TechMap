import type { Metadata } from "next"
import TechMap from "./techmap"

export const metadata: Metadata = {
  title: "TechMap — Find your path in technology",
  description: "Explore technology careers, compare roles, and follow beginner-friendly learning roadmaps at your own pace.",
  icons: { icon: "/techmap.svg" },
}

export default function HomePage() {
  return <TechMap />
}
