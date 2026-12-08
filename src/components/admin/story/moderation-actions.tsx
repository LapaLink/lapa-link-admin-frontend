"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { CommentDialog } from "@/components/admin/comment-dialog"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { moderateStoryUpdate } from "@/lib/admin/story/actions"
import type { ApiError } from "@/lib/api/types"

export function StoryModerationActions({ id, published = false }: { id: string; published?: boolean }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  function stale(error: ApiError) {
    if (error.code !== "STORY_UPDATE_TRANSITION_NOT_ALLOWED" && error.code !== "STORY_UPDATE_NOT_FOUND") return false
    toast.add({ title: error.code === "STORY_UPDATE_NOT_FOUND" ? "Запись больше недоступна" : "Запись уже обработана другим модератором", type: "error" })
    router.refresh()
    return true
  }
  return <div className="flex gap-2">
    {!published && <Button disabled={pending} onClick={() => startTransition(async () => {
      const result = await moderateStoryUpdate(id)
      if (!result.ok) { if (!stale(result.error)) toast.add({ title: result.error.message, type: "error" }); return }
      toast.add({ title: "Запись опубликована", type: "success" }); router.refresh()
    })}>Одобрить</Button>}
    <CommentDialog trigger={published ? "Снять с публикации" : "Отклонить"} disabled={pending}
      title={published ? "Снять запись с публикации" : "Отклонить запись"} description="Укажите причину решения модератора."
      label="Причина" hint="Обязательно, до 500 символов" placeholder="Причина отклонения"
      submitLabel={published ? "Снять с публикации" : "Отклонить"} destructive successTitle="Запись отклонена"
      field="reason" onSubmit={(reason) => moderateStoryUpdate(id, reason)} onSuccess={() => router.refresh()} onError={stale} />
  </div>
}
