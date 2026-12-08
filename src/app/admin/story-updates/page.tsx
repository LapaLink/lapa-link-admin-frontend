import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { ApiErrorAlert } from "@/components/admin/api-error-alert"
import { PageHeader } from "@/components/admin/page-header"
import { StoryModerationActions } from "@/components/admin/story/moderation-actions"
import { TablePagination } from "@/components/admin/table-pagination"
import { NoResults, TableSkeleton } from "@/components/admin/table-states"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { adminGet } from "@/lib/admin/api"
import { formatDateTime, pickParams, type SearchParams } from "@/lib/admin/format"
import type { StoryUpdate } from "@/lib/admin/story/model"
import type { Page } from "@/lib/api/admin-types"

export const metadata: Metadata = { title: "Истории на проверке" }

export default function StoryUpdatesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <><PageHeader title="Истории на проверке" description="Записи «Было / Стало», ожидающие модерации. Сначала самые старые." />
    <Suspense fallback={<TableSkeleton />}><Queue searchParams={searchParams} /></Suspense></>
}

async function Queue({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = pickParams(await searchParams, ["page", "size"])
  const result = await adminGet<Page<StoryUpdate>>("/admin/story-updates", query)
  if (!result.ok) return <ApiErrorAlert error={result.error} />
  return <>
    {result.data.content.length === 0 ? <NoResults description="На этой странице нет записей на проверку" /> : <div className="grid gap-6 lg:grid-cols-2">
      {result.data.content.map((item) => <Card key={item.id}>
        <CardHeader><CardTitle>{item.checkpointCode ?? "Запись без этапа"}</CardTitle><CardDescription>{formatDateTime(item.createdAt)}</CardDescription></CardHeader>
        <CardContent className="flex flex-col gap-4">
          {/* Remote photo URLs are supplied by the backend and have no fixed dimensions. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.photoUrl} alt="Фото истории усыновления" className="max-h-[36rem] w-full rounded-lg object-contain" />
          <p className="whitespace-pre-wrap break-words">{item.caption || "Без подписи"}</p>
          <Link className="underline" href={`/admin/moderation/${encodeURIComponent(item.caseId)}`}>Объявление</Link>
          <Link className="underline" href={`/admin/adoption-requests/${encodeURIComponent(item.adoptionRequestId)}`}>Заявка на усыновление</Link>
        </CardContent>
        <CardFooter><StoryModerationActions id={item.id} /></CardFooter>
      </Card>)}
    </div>}
    <TablePagination page={result.data} params={query} />
  </>
}
