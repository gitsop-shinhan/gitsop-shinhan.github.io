// Each example keeps context once. A leading + or - marks a changed line.
// The patch, file preview and inline review all use the same line positions.
export function revision(source: string, anchor?: string) {
  const lines = source.trim().split('\n');
  const body = lines.map(line => /^[+-]/.test(line) ? line : ' ' + line);
  const current = body.filter(line => !line.startsWith('-'));
  const oldCount = body.filter(line => !line.startsWith('+')).length;
  const header = '@@ -' + (oldCount ? 1 : 0) + ',' + oldCount + ' +1,' + current.length + ' @@';
  const line = current.findIndex(item => item.startsWith('+') && (!anchor || item.includes(anchor))) + 1;
  if (!line) throw new Error('Missing review line: ' + anchor);
  return {
    content: current.map(item => item.slice(1)).join('\n'),
    diff: [header, ...body].join('\n') + '\n',
    newFile: !oldCount, line,
  };
}

export function added(source: string, anchor?: string) {
  return revision(source.trim().split('\n').map(line => '+' + line).join('\n'), anchor);
}

export type Revision = ReturnType<typeof revision>;

export const widgetOrder = revision(`
export type WidgetId = string

export function order(
  saved: readonly WidgetId[],
  available: readonly WidgetId[],
): WidgetId[] {
-  if (saved.length !== available.length) {
-    return [...available].sort()
-  }
-  return saved.slice()
+  const visible = new Set(available)
+  const kept = saved.filter(id => visible.delete(id))
+  return [...kept, ...visible]
}

export function move(
  layout: WidgetId[],
  id: WidgetId,
  step: -1 | 1,
) {
  const from = layout.indexOf(id)
  const to = from + step
-  const next = layout
+  if (from < 0 || to < 0 || to >= layout.length) {
+    return layout
+  }
+  const next = layout.slice()
  next.splice(from, 1)
  next.splice(to, 0, id)
  return next
}`, 'saved.filter')

export const widgetTests = added(`
import { describe, expect, it } from 'vitest'
import { move, order } from './widgetOrder'

describe('restoring a home layout', () => {
  const catalog = ['accounts', 'spending', 'transfer']

  it('keeps the first occurrence of every visible ID', () => {
    const saved = ['spending', 'offers', 'accounts', 'spending']
    expect(order(saved, catalog)).toEqual([
      'spending', 'accounts', 'transfer',
    ])
    expect(saved).toHaveLength(4)
  })

  it('keeps catalog order on a clean install', () => {
    expect(order([], catalog)).toEqual(catalog)
    expect(order(['retired'], catalog)).toEqual(catalog)
  })

  it('leaves the original list intact after a move', () => {
    const updated = move(catalog, 'spending', -1)
    expect(updated[0]).toBe('spending')
    expect(catalog[0]).toBe('accounts')
    expect(move(updated, 'spending', -1)).toBe(updated)
  })
})`, 'const saved =')

export const keyboard = added(`
import { expect, test } from '@playwright/test'

test.describe('Home keyboard navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/home')
    await page.getByRole('button', { name: 'Reset layout' }).click()
  })

  test('moves focus with the widget', async ({ page }) => {
    const spending = page.getByRole('button', { name: 'Spending' })
    const status = page.getByRole('status')
    await spending.focus()
    await spending.press('Alt+ArrowUp')
    await expect(spending).toBeFocused()
    await expect(status).toHaveText('Spending moved to position 1 of 3')
    await spending.press('Alt+ArrowUp')
    await expect(spending).toBeFocused()
    await expect(status).toHaveText('Spending moved to position 1 of 3')
  })

  test('retains the order after refresh', async ({ page }) => {
    const list = page.getByRole('list', { name: 'Widgets' })
    await list.getByText('Spending').press('Alt+ArrowUp')
    await page.reload()
    await expect(list.getByRole('listitem').first()).toHaveText('Spending')
  })
})`)

export const widgetList = revision(`
import { useState } from 'react'
+import { move } from './widgetOrder'

export function WidgetList({ initial, labels, save }: Props) {
  const [ids, setIds] = useState(initial)
+  const [notice, announce] = useState('')

+  function onMove(id: string, step: -1 | 1) {
+    const next = move(ids, id, step)
+    if (next === ids) return
+    setIds(next)
+    save(next)
+    const position = next.indexOf(id) + 1
+    announce(labels[id] + ' moved to position ' + position + ' of ' + next.length)
+  }
+
  return (
    <section>
      <ul aria-label="Widgets">
-        {ids.map((id, index) => <li key={index}>{labels[id]}</li>)}
+        {ids.map(id => (
+          <li key={id}>
+            <WidgetButton onMove={step => onMove(id, step)}>
+              {labels[id]}
+            </WidgetButton>
+          </li>
+        ))}
      </ul>
+      <span role="status" aria-live="polite">{notice}</span>
    </section>
  )
}`, 'next === ids')

export const migrationTests = added(`
import { describe, expect, it } from 'vitest'
import { migrate, restore } from './migrateLayout'

describe('legacy positions', () => {
  const previous = ['cards', 'accounts', 'offers']
  const current = ['accounts', 'cards', 'transfer']

  it('resolves IDs against the previous catalog', () => {
    expect(migrate([1, 0], previous)).toEqual(['accounts', 'cards'])
  })

  it('ignores stale and invalid indices', () => {
    expect(migrate([3, -1, 0], previous)).toEqual(['cards'])
    expect(migrate([0], [])).toEqual([])
  })

  it('uses the current catalog if the snapshot was lost', () => {
    const saved = { version: 1, positions: [1, 0] } as const
    expect(restore(saved, current)).toEqual(current)
  })

  it('preserves a version two layout on the next launch', () => {
    const saved = { version: 2, ids: ['cards', 'accounts'] } as const
    expect(restore(saved, current)[0]).toBe('cards')
  })
})`)

export const migrateLayout = revision(`
import { order } from './widgetOrder'

type Preferences =
  | { version: 1; positions: readonly number[]; snapshot?: string[] }
  | { version: 2; ids: readonly string[] }

export function migrate(
  positions: readonly number[],
-  current: string[],
+  previous: string[] = [],
) {
-  return positions.map(index => current[index])
+  return positions.flatMap(index => {
+    if (!Number.isInteger(index)) return []
+    const id = previous[index]
+    return id ? [id] : []
+  })
}

export function restore(
  prefs: Preferences,
  catalog: string[],
) {
  const saved = prefs.version === 1
-    ? migrate(prefs.positions, catalog)
+    ? migrate(prefs.positions, prefs.snapshot)
    : prefs.ids
  return order(saved, catalog)
}`, 'previous: string[]')

export const searchCache = revision(`
type Entry = {
  items: SearchResult[]
  expiresAt: number
}

-const cache = new Map<string, Entry>()
+const workspaces = new Map<string, Map<string, Entry>>()
+const capacity = 20
+const ttl = 60_000

export function getCache(workspaceId: string) {
-  return cache
+  let cache = workspaces.get(workspaceId)
+  if (!cache) {
+    cache = new Map()
+    workspaces.set(workspaceId, cache)
+  }
+  return cache
}

export function remember(
  workspaceId: string,
  term: string,
  items: SearchResult[],
) {
-  cache.set(term, { items, expiresAt: Infinity })
+  const cache = getCache(workspaceId)
+  cache.delete(term)
+  cache.set(term, { items, expiresAt: Date.now() + ttl })
+  const first = cache.keys().next()
+  if (cache.size > capacity && !first.done) cache.delete(first.value)
}`, 'workspaces.get')

export const workspaceSwitch = added(`
import { test, expect } from './fixtures'

test.describe('search isolation', () => {
  test('discards a late response after switching', async ({ palette, server }) => {
    await palette.open('A')
    const pending = server.deferResults('A', 'cards')
    await palette.search('cards')
    await palette.switchTo('B')
    pending.resolve(['Cards in A'])
    await expect(palette.rows).toHaveCount(0)
    await expect(palette.input).toBeEmpty()
  })

  test('keeps a fresh session on a round trip', async ({ palette, server }) => {
    await palette.open('A')
    const stale = server.deferResults('A', 'loans')
    await palette.search('loans')
    await palette.switchTo('B')
    await palette.switchTo('A')
    server.reply('A', 'balance', ['Latest balance'])
    await palette.search('balance')
    stale.resolve(['Old loans'])
    await expect(palette.rows).toHaveText(['Latest balance'])
  })
})`, 'toHaveCount(0)')

export const searchResults = revision(`
import { useEffect, useRef, useState } from 'react'
import { search } from './palette'

export function useResults(workspaceId: string) {
  const [rows, setRows] = useState<SearchResult[]>([])
+  const activeSession = useRef(0)
+  const [busy, setBusy] = useState(false)

  useEffect(() => {
+    activeSession.current++
    setRows([])
+    setBusy(false)
  }, [workspaceId])

  async function update(term: string) {
-    setRows(await search(workspaceId, term))
+    const session = ++activeSession.current
+    setBusy(true)
+    try {
+      const result = await search(workspaceId, term)
+      if (session === activeSession.current) setRows(result)
+    } finally {
+      if (session === activeSession.current) setBusy(false)
+    }
  }

-  return { rows, update }
+  return { rows, busy, update }
}`, 'setRows(result)')

export const palette = revision(`
import { lookup } from './index'
+import { getCache, remember } from './cache'

export async function search(
  workspaceId: string,
  query: string,
): Promise<SearchResult[]> {
-  const term = query.trim()
+  const term = query.trim().toLowerCase()
  if (!term) return []

-  return lookup(workspaceId, term)
+  const cache = getCache(workspaceId)
+  const entry = cache.get(term)
+  const now = Date.now()
+  if (entry && entry.expiresAt > now) {
+    return entry.items
+  }
+  cache.delete(term)
+
+  const items = await lookup(workspaceId, term)
+  const visible = items.filter(item => !item.archived)
+  remember(workspaceId, term, visible)
+  return visible
}`)

export const approvalBadge = revision(`
import { Badge } from './Badge'
import { Check, Clock } from './icons'

type Props = {
  isApproved: boolean
  compact?: boolean
}

export function MRApprovalStatusBadge({
  isApproved,
  compact = false,
}: Props) {
-  const tone = isApproved ? 'success' : 'warning'
-  return <Badge tone={tone} />
+  const approvalStatusLabel = isApproved ? 'Approved' : 'Pending Approval'
+  const approvalStatusVariant = isApproved ? 'success' : 'warning'
+  const Icon = isApproved ? Check : Clock
+
+  return (
+    <Badge
+      tone={approvalStatusVariant}
+      size={compact ? 'small' : 'medium'}
+    >
+      <Icon aria-hidden="true" />
+      <span>{approvalStatusLabel}</span>
+    </Badge>
+  )
}`)

export const reviewSnapshots = added(`
import { expect, test } from './fixtures'

for (const width of [320, 390, 768]) {
  test.describe('approval row at ' + width, () => {
    test.use({ viewport: { width, height: 844 } })

    test('keeps the full pending label', async ({ review }) => {
      await review.openPending()
      const row = review.firstRow
      await expect(row.getByText('Pending Approval')).toBeVisible()
      await expect(row).toHaveScreenshot('pending-' + width + '.png')
    })

    test('announces the result once', async ({ review }) => {
      await review.openPending()
      const row = review.firstRow
      const approve = row.getByRole('button', { name: 'Approve' })
      await approve.focus()
      await approve.press('Enter')
      await expect(approve).toBeFocused()
      await expect(row.getByRole('status')).toHaveText('Approved')
      await expect(row).toHaveScreenshot('approved-' + width + '.png')
    })
  })
}`, 'toHaveScreenshot')

export const reviewRow = revision(`
import { Avatar } from './Avatar'
+import { MRApprovalStatusBadge } from './MRApprovalStatusBadge'

export function ReviewRow({ review, approve, compact }: Props) {
  const { author, approved } = review

  return (
-    <tr aria-live="polite">
+    <tr>
      <th scope="row">
        <Avatar user={author} />
        <span>{author.name}</span>
      </th>
-      <td>{approved ? '✓' : '…'}</td>
+      <td role="status" aria-live="polite">
+        <MRApprovalStatusBadge
+          isApproved={approved}
+          compact={compact}
+        />
+      </td>
      <td>
        <button
          aria-disabled={approved}
          onClick={() => !approved && approve(review.id)}
        >
          Approve
        </button>
      </td>
    </tr>
  )
}`, 'role="status"')

export const buttons = revision(`
.primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding-inline: 16px;
-  background: #345ce3;
-  color: white;
+  background: var(--action-default);
+  color: var(--on-action);
  border-radius: 8px;
}

+.primary:hover:not(:disabled) {
+  background: var(--action-hover);
+}
+
-.primary:active {
-  background: #2642bb;
+.primary:active:not(:disabled) {
+  background: var(--action-pressed);
+  color: var(--on-action);
}

.primary:disabled {
-  opacity: 0.5;
+  background: var(--surface-disabled);
+  color: var(--text-disabled);
  cursor: not-allowed;
}`, 'action-pressed')

export const sheet = revision(`
.sheet {
  display: grid;
  grid-template-rows: auto 1fr auto;
  max-height: 100dvh;
  background: var(--surface-raised);
  border-radius: 20px 20px 0 0;
}

.body {
  overflow-y: auto;
+  overscroll-behavior: contain;
}

.actions {
  display: flex;
-  overflow: hidden;
-  padding: 0;
+  gap: 12px;
+  padding: 8px;
+  padding-bottom: max(8px, env(safe-area-inset-bottom));
}

+@media (max-width: 360px) {
+  .actions {
+    flex-direction: column;
+  }
+}`, 'safe-area-inset-bottom')

export const buttonTests = added(`
import { expect, test } from './fixtures'

for (const theme of ['light', 'dark']) {
  for (const width of [320, 390, 768]) {
    test.describe(theme + ' / ' + width, () => {
      test.use({ viewport: { width, height: 768 } })

      test('compares review actions', async ({ sheet, page }) => {
        await sheet.open({ theme })
        const actions = sheet.actions
        const button = sheet.confirm
        await expect(actions).toHaveScreenshot('default.png')
        await page.keyboard.press('Tab')
        await expect(button).toBeFocused()
        await expect(actions).toHaveScreenshot('focus.png')
        await button.hover()
        await page.mouse.down()
        await expect(actions).toHaveScreenshot('pressed.png')
        await page.mouse.up()
        await sheet.setPending(true)
        await expect(button).toBeDisabled()
        await expect(actions).toHaveScreenshot('disabled.png')
      })
    })
  }
}`)

export const focus = added(`
.primary:focus-visible,
.secondary:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
  scroll-margin-block: 8px;
}

.actions:focus-within {
  position: relative;
  z-index: 1;
}

[data-theme="dark"] .actions {
  --focus-ring: var(--blue-200);
}

@media (forced-colors: active) {
  .primary:focus-visible,
  .secondary:focus-visible {
    outline-color: Highlight;
    box-shadow: none;
  }
}`, 'outline-offset')

export const filters = revision(`
import { useSearchParams } from 'react-router-dom'

const filters = ['all', 'unread', 'mentions', 'assigned'] as const
type Filter = typeof filters[number]

export function useFilters() {
  const [params, setParams] = useSearchParams()
-  const filter = 'all'
+  const value = params.get('filter')
+  const filter = filters.find(item => item === value) ?? 'all'

  function select(next: Filter) {
-    setParams({ filter: next })
+    const updated = new URLSearchParams(params)
+    updated.delete('cursor')
+    if (next === 'all') {
+      updated.delete('filter')
+    } else {
+      updated.set('filter', next)
+    }
+    setParams(updated)
  }

  return {
    filter,
    select,
+    clear: () => select('all'),
  }
}`, 'filters.find')

export const inboxTests = added(`
import { test, expect } from './fixtures'

test.describe('notification history', () => {
  test('returns to the same thread', async ({ page, inbox }) => {
    await inbox.open()
    await inbox.select('mentions')
    await inbox.openThread(18)
    await page.goBack()
    await expect(inbox.activeFilter).toHaveText('Mentions')
    await expect(inbox.thread(18)).toBeInViewport()
  })

  test('clears an empty list', async ({ inbox }) => {
    await inbox.open('unread')
    await inbox.markAllRead()
    await expect(inbox.empty).toBeVisible()
    await inbox.clear.click()
    await expect(inbox.activeFilter).toHaveText('All')
  })

  test('recovers from a retired filter', async ({ inbox }) => {
    await inbox.open('archived')
    await expect(inbox.activeFilter).toHaveText('All')
  })
})`)

export const scroll = revision(`
type Anchor = {
  id: string
  offset: number
}

export function save(list: ThreadList): Anchor | null {
  const first = list.firstVisible()
  if (!first) return null
  return {
    id: first.id,
-    offset: list.scrollTop,
+    offset: first.top - list.top,
  }
}

export function restore(list: ThreadList, saved: Anchor | null) {
-  if (saved) list.scrollTop = saved.offset
+  const anchor = saved && list.find(saved.id)
+  if (!anchor) {
+    list.scrollToTop()
+    return
+  }
+  list.scrollToItem(anchor.id)
+  list.scrollBy(-saved.offset)
}`, 'const anchor')

export const emptyState = revision(`
type Props = {
  filter: string
  clearFilters: () => void
}

+const messages: Record<string, string> = {
+  unread: 'No unread updates',
+  mentions: 'No new mentions',
+  assigned: 'No assigned items',
+}
+
export function EmptyState({ filter, clearFilters }: Props) {
-  return <p>No results</p>
+  const message = messages[filter]
+  return (
+    <section aria-labelledby="empty-title">
+      <h3 id="empty-title">{message ?? 'No updates yet'}</h3>
+      {message && (
+        <button type="button" onClick={clearFilters}>
+          Show all updates
+        </button>
+      )}
+    </section>
+  )
}`, 'onClick={clearFilters}')

export const setup = revision(`
# Local development

## Requirements

- Node.js 22
- npm with lockfile support
+- A clean working tree

## Install

-Run npm install.
+Run npm ci from the repository root.
+Use the committed lockfile so the preview matches CI.
+If the install fails, check the Node version before retrying.

## Start the preview

+1. Run npm run dev.
+2. Open the local URL printed in the terminal.
+3. Confirm that three sample projects appear.
+4. Open a project and select its first ticket.
+5. Confirm that the ticket shows its assignee and milestone.
+6. Return to the board and verify the current filter.

+## Troubleshooting
+
+- If no configuration exists, choose the sample workspace.
+- If the port is busy, use the next free port.
+- If the list is empty, restore the sample data and reload.
+
## Stop the preview

Press Ctrl+C in the terminal.`, 'npm run dev')

export const guide = revision(`
import { useState } from 'react'

export function Guide({ projects, onSelect }: Props) {
  const [open, setOpen] = useState(true)
  if (!open) return null

  return (
    <section aria-labelledby="guide-heading">
-      <h2 id="guide-heading">Welcome</h2>
+      <h2 id="guide-heading">Your first project</h2>
+      <p>Select a sample project to explore its board.</p>
+      <ul>
+        {projects.map(project => (
+          <li key={project.id}>
+            <button onClick={() => onSelect(project.id)}>
+              {project.name}
+            </button>
+          </li>
+        ))}
+      </ul>
+      <a href="/docs/setup">Open the setup guide</a>
      <button onClick={() => setOpen(false)}>Dismiss</button>
    </section>
  )
}`)

export const summary = revision(`
.summary {
-  display: flex;
-  justify-content: space-between;
+  display: grid;
+  grid-template-columns: minmax(0, 1fr) auto;
+  align-items: baseline;
+  gap: 12px;
  padding: 16px;
  background: var(--surface-raised);
}

.recipient {
-  white-space: nowrap;
+  min-width: 0;
+  overflow-wrap: anywhere;
  color: var(--text-primary);
}

.amount {
+  white-space: nowrap;
+  font-variant-numeric: tabular-nums;
  text-align: right;
}

+@media (max-width: 360px) {
+  .summary {
+    gap: 8px;
+    padding-inline: 12px;
+  }
+}`, 'grid-template-columns')

export const amount = revision(`
type AmountProps = {
  value: number
  currency: string
+  locale: string
}

-export function Amount({ value, currency }: AmountProps) {
+export function Amount({ value, currency, locale }: AmountProps) {
+  const formatter = new Intl.NumberFormat(locale, {
+    style: 'currency',
+    currency,
+    currencyDisplay: 'code',
+  })
+  const label = formatter.format(value)
+
  return (
-    <span>{value}</span>
+    <strong
+      className="amount"
+      aria-label={label}
+      lang={locale}
+    >
+      {label}
+    </strong>
  )
}`, 'Intl.NumberFormat')

export const rail = revision(`
.rail {
  display: flex;
  flex-direction: column;
-  width: 236px;
+  width: 64px;
  background: var(--surface-raised);
+  transition: width 120ms ease-out;
}

.item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
+  padding-inline: 20px;
}

+.rail:not(:focus-within) .label {
+  position: absolute;
+  clip-path: inset(50%);
+}
+
+.rail:focus-within {
+  width: 236px;
+}
+
+@media (prefers-reduced-motion: reduce) {
+  .rail { transition: none; }
+}`, 'width: 64px')

export const modal = revision(`
import { useEffect } from 'react'
+import { remember, restore } from './modal/focusStack'

export function Modal({ trigger, heading, onClose, children }: Props) {
+  useEffect(() => {
+    remember(trigger)
+    return () => restore(heading)
+  }, [trigger, heading])
+
  function handleKey(event: React.KeyboardEvent) {
-    if (event.key === 'Escape') onClose()
+    if (event.key !== 'Escape') return
+    event.stopPropagation()
+    onClose()
  }

  return (
    <section
      role="dialog"
+      aria-modal="true"
      aria-labelledby="dialog-title"
      onKeyDown={handleKey}
    >
      {children}
      <button onClick={onClose}>Close</button>
    </section>
  )
}`, 'restore(heading)')

export const dialogTests = added(`
import { test, expect } from './fixtures'

test.describe('dialog focus restoration', () => {
  test('returns one level at a time', async ({ page, requests }) => {
    const openRequest = requests.create
    await openRequest.click()
    const openMembers = page.getByRole('button', { name: 'Members' })
    await openMembers.click()
    await page.keyboard.press('Escape')
    await expect(openMembers).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(openRequest).toBeFocused()
  })

  test('handles a removed trigger', async ({ requests }) => {
    await requests.removeFirst()
    await requests.confirm.click()
    await expect(requests.heading).toBeFocused()
  })

  test('preserves the scroll offset', async ({ requests, page }) => {
    await requests.last.scrollIntoViewIfNeeded()
    const before = await requests.last.boundingBox()
    await requests.last.click()
    await page.keyboard.press('Escape')
    expect(await requests.last.boundingBox()).toEqual(before)
  })
})`, 'expect(openMembers)')

export const focusStack = revision(`
-let activeTrigger: HTMLElement | null = null
+const triggers: HTMLElement[] = []

export function remember(trigger: HTMLElement) {
-  activeTrigger = trigger
+  triggers.push(trigger)
}

+function canReceiveFocus(element?: HTMLElement) {
+  if (!element?.isConnected) return false
+  if (element.matches(':disabled')) return false
+  return !element.closest('[inert]')
+}
+
export function restore(heading: HTMLElement) {
-  activeTrigger?.focus()
-  activeTrigger = null
+  const trigger = triggers.pop()
+  const target = canReceiveFocus(trigger) ? trigger : heading
+  if (!target) return
+  target.focus({ preventScroll: true })
}
+
+export function clear() {
+  triggers.length = 0
+}
+
+export function hasOpenDialog() {
+  return triggers.length > 0
+}`, 'triggers.pop')

export const modalStyles = revision(`
.dialog {
  display: flex;
  flex-direction: column;
  max-height: 80dvh;
  border-radius: 16px;
  background: var(--surface-raised);
}

.body {
  overflow-y: auto;
+  padding: 8px;
+  scroll-padding: 8px;
}

-.trigger:focus {
-  outline: none;
+.trigger:focus-visible {
+  outline: 2px solid var(--focus);
+  outline-offset: 4px;
}

+.heading:focus-visible {
+  outline: 2px solid var(--focus);
+  border-radius: 4px;
+}
+
+@media (forced-colors: active) {
+  .dialog { border: 1px solid CanvasText; }
+}`)

export const surfaces = revision(`
import { gray, white } from '../tokens/colorTokens'

type Mode = 'light' | 'dark'

export function surfaces(mode: Mode) {
-  const panel = gray[50]
-  const divider = gray[100]
+  const dark = mode === 'dark'
+  const panel = dark ? gray[800] : white
+  const divider = dark ? gray[700] : gray[100]
+  const canvas = dark ? gray[900] : gray[50]

  return {
-    canvas: white,
-    menu: white,
+    canvas,
+    menu: panel,
+    commandPalette: panel,
+    popover: panel,
+    overlayBorder: divider,
    dialog: panel,
+    tooltip: panel,
    divider,
+    text: dark ? gray[50] : gray[900],
+    muted: dark ? gray[300] : gray[600],
  }
}`, 'const panel')

export const tokens = revision(`
export const white = '#ffffff'

export const gray = {
  50: '#f6f8fc',
  100: '#e4e8ef',
  200: '#d7dde6',
  300: '#a4b0c2',
  400: '#8997aa',
  500: '#68788e',
  600: '#4b586b',
+  700: '#37414c',
+  800: '#242b35',
  900: '#0d121a',
} as const

+export type GrayStep = keyof typeof gray
+
+export function grayVariable(step: GrayStep) {
+  return 'var(--gray-' + step + ', ' + gray[step] + ')'
+}
+
+export const darkSurfaceSteps = {
+  border: 700,
+  panel: 800,
+  canvas: 900,
+} as const satisfies Record<string, GrayStep>`)

export function settings(area: string, option: string, before: number, after: number) {
  return revision(`
import { readOverrides } from '../config'

export const scope = '${area}'
-export const ${option} = ${before}
+export const ${option} = ${after}

export function resolveSettings(workspaceId: string) {
  const config = readOverrides(workspaceId, scope)
-  const value = config?.${option} || ${option}
+  const candidate = config?.${option}
+  const valid = Number.isSafeInteger(candidate) && candidate > 0
+  const value = valid ? candidate : ${option}

  return {
    workspaceId,
    scope,
    ${option}: value,
+    source: valid ? 'workspace' : 'default',
  }
}

+export function hasOverride(workspaceId: string) {
+  const settings = resolveSettings(workspaceId)
+  return settings.source === 'workspace'
+}
+
+export function defaultSettings() {
+  return { scope, ${option}, source: 'default' }
+}`)
}

export function settingsTests(area: string, option: string, after: number) {
  return added(`
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { readOverrides } from '../config'
import { defaultSettings, hasOverride, resolveSettings } from './settings'

vi.mock('../config', () => ({ readOverrides: vi.fn() }))
const read = vi.mocked(readOverrides)

describe('${area} settings', () => {
  beforeEach(() => read.mockReset())

  it('loads the new default without a workspace override', () => {
    expect(defaultSettings().${option}).toBe(${after})
    expect(resolveSettings('alpha').source).toBe('default')
    expect(read).toHaveBeenCalledWith('alpha', '${area}')
  })

  it.each([0, -1, 1.5, Number.NaN])('ignores an invalid value of %s', value => {
    read.mockReturnValue({ ${option}: value })
    expect(hasOverride('alpha')).toBe(false)
    expect(resolveSettings('alpha').${option}).toBe(${after})
  })

  it('keeps overrides local to the selected workspace', () => {
    read.mockImplementation(id => id === 'alpha' ? { ${option}: ${after + 1} } : undefined)
    expect(resolveSettings('alpha').${option}).toBe(${after + 1})
    expect(resolveSettings('beta').${option}).toBe(${after})
  })
})`, 'it.each')
}
