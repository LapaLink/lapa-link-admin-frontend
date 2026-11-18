"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useTransition } from "react"
import { SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

/**
 * Table filters. Submitting navigates on the client with the same query a plain GET form would send
 * (empty values included, `page` dropped), so the table reloads without a full page load and the scroll
 * position stays where it was.
 */
export function FilterForm({
  resetHref,
  children,
}: {
  resetHref: string
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [pending, startTransition] = useTransition()

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = new URLSearchParams()
    new FormData(event.currentTarget).forEach((value, key) => {
      if (typeof value === "string") query.append(key, value)
    })
    startTransition(() => router.push(`${pathname}?${query}`, { scroll: false }))
  }

  return (
    <form
      method="get"
      onSubmit={submit}
      className="flex flex-wrap items-end gap-3 rounded-xl border bg-muted/40 p-3"
    >
      {children}
      <div className="ml-auto flex gap-2">
        <Button variant="ghost" nativeButton={false} render={<Link href={resetHref} scroll={false} />}>
          Сбросить
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner data-icon="inline-start" /> : <SearchIcon data-icon="inline-start" />}
          Применить
        </Button>
      </div>
    </form>
  )
}
