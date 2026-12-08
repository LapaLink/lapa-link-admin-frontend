import type { Metadata } from "next"
import { Suspense } from "react"
import { StorySettingsList } from "@/components/admin/story/settings-list"
import { TableSkeleton } from "@/components/admin/table-states"

export const metadata: Metadata = { title: "Очки рейтинга" }

export default function SettingsPage() {
  return <Suspense fallback={<TableSkeleton />}><StorySettingsList kind="point-rules" /></Suspense>
}
