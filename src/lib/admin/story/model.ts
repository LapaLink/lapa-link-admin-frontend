import { z } from "zod"

export const codeSchema = z.string().regex(/^[A-Z][A-Z0-9_]{1,63}$/, "Введите код из 2–64 заглавных латинских букв, цифр и _")
const common = {
  nameRu: z.string().trim().min(1, "Введите название").max(100),
  nameBe: z.string().trim().min(1, "Введите название").max(100),
  descriptionRu: z.string().max(300).nullable(),
  descriptionBe: z.string().max(300).nullable(),
  sortOrder: z.number().int(),
  active: z.boolean(),
}
export const checkpointSchema = z.object({
  ...common,
  offsetDays: z.number().int().min(0),
  required: z.boolean(),
  completesTimeline: z.boolean(),
})
export const pointRuleSchema = z.object({ ...common, points: z.number().int().min(0) })
export type CheckpointInput = z.infer<typeof checkpointSchema>
export type PointRuleInput = z.infer<typeof pointRuleSchema>
export type StoryCheckpoint = CheckpointInput & { code: string; createdAt: string; updatedAt: string }
export type PointRule = PointRuleInput & { code: string; createdAt: string; updatedAt: string }
export type SettingsKind = "story-checkpoints" | "point-rules"
export type StoryUpdate = {
  id: string
  adoptionRequestId: string
  caseId: string
  userId: string
  checkpointCode: string | null
  caption: string | null
  photoUrl: string
  status: "PENDING_REVIEW" | "PUBLISHED" | "REJECTED"
  rejectionReason: string | null
  moderatedBy: string | null
  moderatedAt: string | null
  createdAt: string
}
