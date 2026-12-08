"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { deleteStorySetting } from "@/lib/admin/story/actions"
import type { SettingsKind } from "@/lib/admin/story/model"
import type { ApiError } from "@/lib/api/types"

export function DeleteSetting({ kind, code }: { kind: SettingsKind; code: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<ApiError>()
  const [pending, startTransition] = useTransition()
  return <AlertDialog open={open} onOpenChange={(value) => { if (!pending) { setOpen(value); setError(undefined) } }}>
    <AlertDialogTrigger render={<Button variant="destructive" size="sm" />}>Удалить</AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader><AlertDialogTitle>Удалить {code}?</AlertDialogTitle><AlertDialogDescription>
        {kind === "point-rules" ? "Правило перестанет учитываться в рейтинге всех пользователей." : "Этап будет удалён. Если по нему уже есть записи истории, его можно только деактивировать."}
      </AlertDialogDescription></AlertDialogHeader>
      {error && <Alert variant="destructive"><AlertDescription>{error.message}</AlertDescription></Alert>}
      <AlertDialogFooter><AlertDialogCancel disabled={pending}>Отмена</AlertDialogCancel>
        <AlertDialogAction variant="destructive" disabled={pending} onClick={(event) => {
          event.preventDefault()
          startTransition(async () => {
            const result = await deleteStorySetting(kind, code)
            if (!result.ok) {
              setError(result.error.code === "STORY_CHECKPOINT_IN_USE" ? { ...result.error, message: "По этапу уже есть записи истории. Вместо удаления откройте «Изменить» и выключите «Активен»." } : result.error)
              return
            }
            setOpen(false); toast.add({ title: "Удалено", type: "success" }); router.refresh()
          })
        }}>Удалить</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
}
