"use client"

import { useLinkStatus } from "next/link"

/**
 * Render inside a `Link`: marks it while its navigation is loading. Style the link with
 * `has-[[data-pending]]:…` so the clicked control shows that the table is being refreshed.
 */
export function LinkPending() {
  const { pending } = useLinkStatus()
  return pending ? <span data-pending hidden /> : null
}
