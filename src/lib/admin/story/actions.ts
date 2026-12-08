"use server"

import { z } from "zod"
import { adminSend } from "@/lib/admin/api"
import type { ApiResult } from "@/lib/api/types"
import { checkpointSchema, codeSchema, pointRuleSchema, type SettingsKind, type StoryUpdate } from "./model"

function invalid(error: z.ZodError): ApiResult<never> {
  const fields: Record<string, string> = {}
  for (const issue of error.issues) fields[String(issue.path[0])] ??= issue.message
  return { ok: false, error: { status: 400, code: "VALIDATION_FAILED", message: "Проверьте поля формы", fields } }
}

export async function saveStorySetting(kind: SettingsKind, code: string, input: unknown, creating: boolean): Promise<ApiResult<unknown>> {
  if (kind !== "story-checkpoints" && kind !== "point-rules") throw new Error("Unknown settings section")
  const parsedCode = codeSchema.safeParse(code)
  if (!parsedCode.success) return invalid(parsedCode.error)
  const parsed = (kind === "story-checkpoints" ? checkpointSchema : pointRuleSchema).safeParse(input)
  if (!parsed.success) return invalid(parsed.error)
  return adminSend(creating ? "POST" : "PUT", `/admin/${kind}${creating ? "" : `/${encodeURIComponent(code)}`}`,
    creating ? { ...parsed.data, code } : parsed.data)
}

export async function deleteStorySetting(kind: SettingsKind, code: string) {
  if (kind !== "story-checkpoints" && kind !== "point-rules") throw new Error("Unknown settings section")
  const parsed = codeSchema.safeParse(code)
  if (!parsed.success) return invalid(parsed.error)
  return adminSend("DELETE", `/admin/${kind}/${encodeURIComponent(code)}`)
}

export async function moderateStoryUpdate(id: string, reason?: string): Promise<ApiResult<StoryUpdate>> {
  if (reason !== undefined) {
    const parsed = z.object({ reason: z.string().trim().min(1, "Введите причину").max(500) }).safeParse({ reason })
    if (!parsed.success) return invalid(parsed.error)
    return adminSend("POST", `/admin/story-updates/${encodeURIComponent(id)}/reject`, parsed.data)
  }
  return adminSend("POST", `/admin/story-updates/${encodeURIComponent(id)}/approve`)
}
