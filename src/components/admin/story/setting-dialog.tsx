"use client"

import { useId, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { saveStorySetting } from "@/lib/admin/story/actions"
import type { PointRule, SettingsKind, StoryCheckpoint } from "@/lib/admin/story/model"
import type { ApiError } from "@/lib/api/types"

export function SettingDialog({ kind, item }: { kind: SettingsKind; item?: StoryCheckpoint | PointRule }) {
  const id = useId()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<ApiError>()
  const [pending, startTransition] = useTransition()
  const checkpoint = kind === "story-checkpoints"
  const initial = {
    code: item?.code ?? "", nameRu: item?.nameRu ?? "", nameBe: item?.nameBe ?? "",
    descriptionRu: item?.descriptionRu ?? "", descriptionBe: item?.descriptionBe ?? "",
    sortOrder: String(item?.sortOrder ?? 0), active: item?.active ?? true,
    offsetDays: String(item && "offsetDays" in item ? item.offsetDays : 0),
    points: String(item && "points" in item ? item.points : 0),
    required: item && "required" in item ? item.required : true,
    completesTimeline: item && "completesTimeline" in item ? item.completesTimeline : false,
  }
  const [form, setForm] = useState(initial)
  type Key = keyof typeof form
  const fieldError = (key: Key) => error?.fields?.[key]
    ?? (key === "code" && error?.code?.endsWith("ALREADY_EXISTS") ? "Этот код уже занят" : undefined)
    ?? ((key === "offsetDays" || key === "completesTimeline") && error?.code === "STORY_CHECKPOINT_OFFSET_TAKEN" ? "Конфликт с другим активным этапом" : undefined)

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const common = { nameRu: form.nameRu, nameBe: form.nameBe, descriptionRu: form.descriptionRu.trim() || null,
      descriptionBe: form.descriptionBe.trim() || null, sortOrder: Number(form.sortOrder), active: form.active }
    startTransition(async () => {
      const result = await saveStorySetting(kind, form.code, checkpoint
        ? { ...common, offsetDays: Number(form.offsetDays), required: form.required, completesTimeline: form.completesTimeline }
        : { ...common, points: Number(form.points) }, !item)
      if (!result.ok) { setError(result.error); return }
      setOpen(false)
      toast.add({ title: "Сохранено", type: "success" })
      router.refresh()
    })
  }

  function textField(key: "code" | "nameRu" | "nameBe" | "offsetDays" | "points" | "sortOrder", label: string, numeric = false) {
    return <Field data-invalid={Boolean(fieldError(key))}>
      <FieldLabel htmlFor={`${id}-${key}`}>{label}</FieldLabel>
      <Input id={`${id}-${key}`} required type={numeric ? "number" : "text"}
        min={numeric && key !== "sortOrder" ? 0 : undefined} step={numeric ? 1 : undefined}
        maxLength={key === "code" ? 64 : numeric ? undefined : 100} minLength={key === "code" ? 2 : undefined}
        pattern={key === "code" ? "[A-Z][A-Z0-9_]{1,63}" : undefined} readOnly={key === "code" && Boolean(item)}
        value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} aria-invalid={Boolean(fieldError(key))} />
      {key === "code" && <FieldDescription>2–64 символа: заглавные латинские буквы, цифры и _. Начинается с буквы. После создания не меняется.</FieldDescription>}
      {key === "points" && <FieldDescription>Изменение применится к уже начисленным очкам немедленно.</FieldDescription>}
      <FieldError>{fieldError(key)}</FieldError>
    </Field>
  }
  function toggle(key: "active" | "required" | "completesTimeline", label: string) {
    return <Field data-invalid={Boolean(fieldError(key))}>
      <FieldLabel htmlFor={`${id}-${key}`}>{label}</FieldLabel>
      <Switch id={`${id}-${key}`} checked={form[key]} onCheckedChange={(value) => setForm({ ...form, [key]: value })} aria-invalid={Boolean(fieldError(key))} />
      {key === "completesTimeline" && <FieldDescription>Только один активный этап может завершать историю.</FieldDescription>}
      <FieldError>{fieldError(key)}</FieldError>
    </Field>
  }
  return <Dialog open={open} onOpenChange={(value) => { if (!pending) { setOpen(value); setError(undefined); setForm(initial) } }}>
    <DialogTrigger render={<Button variant={item ? "outline" : "default"} size="sm" />}>{item ? "Изменить" : "Добавить"}</DialogTrigger>
    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
      <form onSubmit={submit} className="flex flex-col gap-6">
        <DialogHeader><DialogTitle>{item ? "Редактирование" : "Создание"} {checkpoint ? "этапа истории" : "правила рейтинга"}</DialogTitle>
          <DialogDescription>Названия и описания задаются на русском и белорусском языках.</DialogDescription></DialogHeader>
        <FieldGroup>
          {error && <Alert variant="destructive"><AlertDescription>{error.message}</AlertDescription></Alert>}
          {textField("code", "Код")}
          {textField("nameRu", "Название (RU)")}{textField("nameBe", "Название (BE)")}
          {(["descriptionRu", "descriptionBe"] as const).map((key) => <Field key={key} data-invalid={Boolean(fieldError(key))}>
            <FieldLabel htmlFor={`${id}-${key}`}>Описание ({key === "descriptionRu" ? "RU" : "BE"})</FieldLabel>
            <Textarea id={`${id}-${key}`} maxLength={300} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} aria-invalid={Boolean(fieldError(key))} />
            <FieldError>{fieldError(key)}</FieldError>
          </Field>)}
          {checkpoint ? textField("offsetDays", "Дней после одобрения заявки", true) : textField("points", "Очки", true)}
          {textField("sortOrder", "Порядок сортировки", true)}
          {checkpoint && <>{toggle("required", "Обязательный этап")}{toggle("completesTimeline", "Финальный этап")}</>}
          {toggle("active", "Активен")}
        </FieldGroup>
        <DialogFooter><DialogClose render={<Button variant="outline" disabled={pending} />}>Отмена</DialogClose><Button type="submit" disabled={pending}>Сохранить</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
}
