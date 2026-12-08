import { ApiErrorAlert } from "@/components/admin/api-error-alert"
import { DataTable } from "@/components/admin/data-table"
import { PageHeader } from "@/components/admin/page-header"
import { NoResults } from "@/components/admin/table-states"
import { DeleteSetting } from "@/components/admin/story/delete-setting"
import { SettingDialog } from "@/components/admin/story/setting-dialog"
import { Badge } from "@/components/ui/badge"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { adminGet } from "@/lib/admin/api"
import type { PointRule, SettingsKind, StoryCheckpoint } from "@/lib/admin/story/model"

export async function StorySettingsList({ kind }: { kind: SettingsKind }) {
  const checkpoint = kind === "story-checkpoints"
  const result = await adminGet<(StoryCheckpoint | PointRule)[]>(`/admin/${kind}`)
  return <>
    <PageHeader title={checkpoint ? "Этапы истории" : "Очки рейтинга"} description={checkpoint ? "Обязательные этапы истории «Было / Стало» после усыновления" : "Изменения очков сразу пересчитывают рейтинг всех пользователей"}>
      <SettingDialog kind={kind} />
    </PageHeader>
    {!result.ok ? <ApiErrorAlert error={result.error} /> : result.data.length === 0 ? <NoResults description="Добавьте первую запись" /> : <DataTable>
      <TableHeader><TableRow><TableHead>Код / Название</TableHead><TableHead>{checkpoint ? "Дней" : "Очки"}</TableHead><TableHead>Порядок</TableHead><TableHead>Состояние</TableHead><TableHead>Действия</TableHead></TableRow></TableHeader>
      <TableBody>{result.data.map((item) => <TableRow key={item.code}>
        <TableCell><div>{item.code}</div><div>{item.nameRu} / {item.nameBe}</div>
          {item.descriptionRu && <p className="whitespace-pre-line">RU: {item.descriptionRu}</p>}
          {item.descriptionBe && <p className="whitespace-pre-line">BE: {item.descriptionBe}</p>}</TableCell>
        <TableCell>{"offsetDays" in item ? item.offsetDays : item.points}</TableCell><TableCell>{item.sortOrder}</TableCell>
        <TableCell><div className="flex flex-wrap gap-2"><Badge variant={item.active ? "secondary" : "outline"}>{item.active ? "Активен" : "Выключен"}</Badge>
          {"required" in item && item.required && <Badge variant="outline">Обязательный</Badge>}
          {"completesTimeline" in item && item.completesTimeline && <Badge>Финальный</Badge>}</div></TableCell>
        <TableCell><div className="flex gap-2"><SettingDialog kind={kind} item={item} /><DeleteSetting kind={kind} code={item.code} /></div></TableCell>
      </TableRow>)}</TableBody>
    </DataTable>}
  </>
}
