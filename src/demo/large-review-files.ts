import { added, revision } from './review-files.ts';
import type { ReviewStory } from './review-stories.ts';

export type Platform = 'web' | 'service' | 'data' | 'ios' | 'android';
type Changes = ReviewStory['changes'];
const json = (value: unknown) => JSON.stringify(value, null, 2);
const display = (name: string) => name.replace(/[A-Z]/g, letter => ' ' + letter.toLowerCase());

// The same replay is consumed by the contract suite and the platform implementation.
function consumer(platform: Platform, name: string, field: string, type: string) {
  const label = display(field);
  switch (platform) {
    case 'ios':
      return [type + 'Card.swift', revision(`
import SwiftUI

struct ${type}Card: View {
-    let total: Int
+    @SceneStorage("wallet.${name}.selection")
+    private var selectedID: String?
+    let snapshot: ${type}Snapshot?
+    let isOffline: Bool

    var body: some View {
-        Text(String(total))
+        VStack(alignment: .leading, spacing: 8) {
+            Text("${type}").font(.headline)
+            if let item = snapshot {
+                Text(item.${field}, format: .number)
+                    .monospacedDigit()
+                    .accessibilityLabel("${label}")
+                Button("Show details") {
+                    selectedID = item.id
+                }
+            } else {
+                ProgressView()
+            }
+            if isOffline { Text("Last saved value") }
+        }
+        .accessibilityElement(children: .contain)
    }
}

+struct ${type}Snapshot: Decodable, Identifiable {
+    let id: String
+    let revision: Int
+    let ${field}: Int
+}`)] as const;
    case 'android':
      return [type + 'Card.kt', revision(`
package app.history.${name}

import androidx.compose.runtime.*
import androidx.compose.material3.*
+import androidx.compose.runtime.saveable.rememberSaveable
+import androidx.compose.foundation.layout.Column

@Composable
fun ${type}Card(
-    total: Int,
+    item: ${type}Snapshot?,
+    onSelect: (String) -> Unit,
) {
-    Text(total.toString())
+    var expanded by rememberSaveable(item?.id) { mutableStateOf(false) }
+    Column {
+        Text("${type}", style = MaterialTheme.typography.titleMedium)
+        if (item == null) {
+            CircularProgressIndicator()
+            return@Column
+        }
+        Text("${label}: " + item.${field})
+        TextButton(onClick = { expanded = !expanded }) {
+            Text(if (expanded) "Hide" else "Details")
+        }
+        if (expanded) {
+            TextButton(onClick = { onSelect(item.id) }) { Text("Open") }
+        }
+    }
}

+data class ${type}Snapshot(
+    val id: String,
+    val revision: Long,
+    val ${field}: Long
+)`)] as const;
    case 'service':
      return ['handler.ts', revision(`
import { store } from '../store'
+import { decode } from './decode'
+import { reduce } from '../snapshot'

export async function handle(
  workspace: string,
  payload: unknown,
) {
-  const previous = await store.latest('${name}')
-  const next = Object.assign({}, previous, payload)
-  await store.write('${name}', next)
-  return next
+  const event = decode(payload)
+  if (!event || event.workspace !== workspace) {
+    return { status: 422, reason: 'Invalid ${name} event' }
+  }
+
+  return store.transaction(workspace, '${name}', async tx => {
+    const current = await tx.read(event.id)
+    const next = reduce(current, event)
+    if (next === current) {
+      return { status: 200, changed: false }
+    }
+    await tx.write(next)
+    return {
+      status: 200,
+      changed: true,
+      revision: next.revision,
+      ${field}: next.${field},
+    }
+  })
}`)] as const;
    case 'data':
      return ['rollup.sql', revision(`
-WITH totals AS (
-  SELECT workspace, SUM(${field}) AS total
-  FROM ${name}_events
-  GROUP BY workspace
+WITH ranked AS (
+  SELECT
+    workspace,
+    report_day,
+    id,
+    revision,
+    ${field},
+    ROW_NUMBER() OVER (
+      PARTITION BY workspace, report_day, id
+      ORDER BY revision DESC, received_at ASC
+    ) AS position
+  FROM ${name}_events
+  WHERE report_day BETWEEN :start_day AND :end_day
+), totals AS (
+  SELECT
+    workspace,
+    report_day,
+    COUNT(*) AS samples,
+    ${field === 'p95Ms' ? 'PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY p95Ms)' : 'SUM(' + field + ')'} AS total
+  FROM ranked
+  WHERE position = 1
+  GROUP BY workspace, report_day
 )
 SELECT
   workspace,
+  report_day,
+  samples,
   total
 FROM totals
-ORDER BY workspace;
+ORDER BY report_day, workspace;`)] as const;
    case 'web':
      return [type + 'Panel.tsx', revision(`
-import { useEffect, useState } from 'react'
+import { useSyncExternalStore } from 'react'
+import { subscribe, read } from '../store'

type Props = {
  workspace: string
+  recordId: string
+  onOpen: (id: string) => void
}

-export function ${type}Panel({ workspace }: Props) {
-  const [value, setValue] = useState(0)
-  useEffect(() => {
-    fetch('/${name}/' + workspace)
-      .then(response => response.json())
-      .then(item => setValue(item.${field}))
-  }, [workspace])
-  return <span>{value}</span>
+export function ${type}Panel({ workspace, recordId, onOpen }: Props) {
+  const item = useSyncExternalStore(
+    notify => subscribe(workspace, '${name}', recordId, notify),
+    () => read(workspace, '${name}', recordId),
+    () => undefined,
+  )
+
+  return (
+    <section aria-label="${type}" aria-busy={!item}>
+      <h3>${type}</h3>
+      <output aria-live="polite">
+        {item ? item.${field}.toLocaleString() : 'Loading…'}
+      </output>
+      <button disabled={!item} onClick={() => onOpen(recordId)}>
+        View ${label}
+      </button>
+    </section>
+  )
}`)] as const;
  }
}

export function releaseChanges(feature: string, platform: Platform, streams: string[], summary: Record<string, string>): Changes {
  const root = 'src/' + feature + '/';
  const names = streams.map(stream => stream.split('.')[0]);
  const changes: Changes = [];
  const integration = 'feat: connect ' + feature.replaceAll('-', ' ') + ' to the versioned event registry';
  const fields = streams.map(stream => stream.split('.')[1]);
  const primary = Object.keys(summary)[0];
  changes.push([root + 'summary.ts', integration, revision(`
-export function summarize(last: number) {
-  return { ${primary}: last || 0 }
+type Snapshot = {
${fields.map(field => '+  ' + field + ': number').join('\n')}
+}
+
+export function summarize(input: Partial<Snapshot>) {
+  const {
${fields.map(field => '+    ' + field + ',').join('\n')}
+  } = input
+
+  if (
${fields.map((field, i) => '+    ' + field + ' === undefined' + (i < fields.length - 1 ? ' ||' : '')).join('\n')}
+  ) {
+    return { status: 'pending' } as const
+  }
+
+  return {
+    status: 'ready',
${Object.entries(summary).map(([key, expression]) => '+    ' + key + ': ' + expression + ',').join('\n')}
+  } as const
 }`, "status: 'pending'")]);
  changes.push([root + 'registry.ts', integration, revision(`
-import { overwrite } from './legacy'
+import { reduce } from './snapshot'
${names.map(name => `+import { decode as ${name} } from './${name}/decode'`).join('\n')}

-const active = new Map<string, unknown>()
+const decoders = {
${names.map(name => '+  ' + name + ',').join('\n')}
+}

-export function receive(topic: string, payload: unknown) {
-  active.set(topic, overwrite(active.get(topic), payload))
-  return active.get(topic)
+type Topic = keyof typeof decoders
+type Event = NonNullable<ReturnType<typeof decoders[Topic]>>
+const active = new Map<string, Event>()
+
+export function receive(topic: Topic, payload: unknown) {
+  const event = decoders[topic](payload)
+  if (!event) return
+  const key = JSON.stringify([event.workspace, topic, event.id])
+  const current = active.get(key)
+  const next = reduce(current, event)
+  if (next === current) return
+  active.set(key, next)
+  return next
 }`, 'JSON.stringify')]);
  changes.push([root + 'rollout.json', integration, added(json({
    feature, platform, enabled: false, mode: 'compare', streams: names,
    waves: [1, 5, 25, 100].map(percent => ({ percent, observationMinutes: 30, maxDivergence: 0 })),
    fallback: { mode: 'legacy', retainSnapshots: true },
  }))]);

  streams.forEach((stream, index) => {
    const [name, field] = stream.split('.');
    const type = name[0].toUpperCase() + name.slice(1);
    const dir = root + name + '/';
    const subject = [
      'feat: isolate ' + name + ' by workspace and record ID',
      'fix: ignore stale ' + name + ' responses after a retry',
      'refactor: restore ' + name + ' from the latest accepted revision',
      'fix: distinguish zero from missing data in ' + name,
      'feat: refresh ' + name + ' without replaying duplicate events',
      'refactor: validate ' + name + ' before updating the snapshot',
      'feat: track ' + display(field) + ' in the ' + name + ' stream',
      'fix: keep ' + name + ' consistent across reconnects',
      'feat: include ' + name + ' in the release comparison',
      'fix: preserve ' + name + ' when older pages arrive late',
      'feat: publish ' + name + ' alongside the latest report',
    ][index];
    const base = (index + 1) * 7;
    const example = (revision: number, value: number) => ({
      workspace: 'pilot', id: name + '-01', revision, [field]: value,
    });
    const first = example(1, base);
    const latest = example(3, base + 4);
    const replay = [first, latest, example(2, base + 2), latest, example(4, 0)];
    const [file, implementation] = consumer(platform, name, field, type);
    changes.push([dir + file, subject, implementation]);
    changes.push([dir + 'decode.ts', subject, revision(`
export type ${type}Event = {
  id: string
-  value: number
+  workspace: string
+  revision: number
+  ${field}: number
}

-export function decode(raw: any): ${type}Event {
-  return {
-    id: String(raw.id),
-    value: Number(raw.value || 0),
-  }
+export function decode(raw: unknown): ${type}Event | null {
+  if (!raw || typeof raw !== 'object') return null
+  const item = raw as Record<string, unknown>
+  const { id, workspace, revision, ${field} } = item
+  if (typeof id !== 'string' || !id.trim()) return null
+  if (typeof workspace !== 'string' || !workspace.trim()) return null
+  if (typeof revision !== 'number' || !Number.isSafeInteger(revision)) return null
+  if (typeof ${field} !== 'number' || !Number.isSafeInteger(${field})) return null
+  if (revision < 1 || ${field} < 0) return null
+
+  return {
+    id,
+    workspace,
+    revision,
+    ${field},
+  }
}`, 'revision < 1'), index === 0 ? {
      question: 'Can ' + field + ' legitimately be zero when the last item leaves ' + name + '?',
      reply: 'Yes. The decoder now checks the numeric range. The final replay frame explicitly resets ' + field + ' to zero.',
    } : undefined]);
    changes.push([dir + 'schema.json', subject, added(json({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      title: type + 'Event', type: 'object', required: Object.keys(first),
      properties: {
        workspace: { type: 'string', pattern: '\\S' }, id: { type: 'string', pattern: '\\S' },
        revision: { type: 'integer', minimum: 1, maximum: Number.MAX_SAFE_INTEGER },
        [field]: { type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER },
      },
      examples: [first, latest],
    }))]);
    changes.push([dir + 'replay.json', subject, added(json(replay))]);
    changes.push([dir + 'decode.test.ts', subject, added(`
import { describe, expect, it } from 'vitest'
import { decode } from './decode'
import frames from './replay.json'

describe('${name} payloads', () => {
  const valid = frames[0]

  it.each(frames)('reads revision $revision', frame => {
    expect(decode(frame)).toEqual(frame)
  })

  it.each([null, -1, 1.5, '0', Infinity])('rejects ${field} = %s', value => {
    expect(decode({ ...valid, ${field}: value })).toBeNull()
  })

  it('rejects unscoped records', () => {
    expect(decode({ ...valid, workspace: ' ' })).toBeNull()
    expect(decode({ ...valid, id: '' })).toBeNull()
  })

  it('keeps explicit zero', () => {
    const cleared = { ...valid, ${field}: 0 }
    expect(decode(cleared)).toEqual(cleared)
  })
})`)]);
    changes.push([dir + 'replay.test.ts', subject, added(`
import { expect, it } from 'vitest'
import { reduce } from '../snapshot'
import frames from './replay.json'

const [initial, posted, late, duplicate, cleared] = frames

it('keeps the last accepted ${name} revision', () => {
  const current = reduce(initial, posted)
  const next = reduce(current, late)
  expect(next).toBe(current)
  expect(next.${field}).toBe(${base + 4})
})

it('does not publish duplicate ${name} frames', () => {
  const result = reduce(posted, duplicate)
  expect(result).toBe(posted)
})

it('resets ${field} only on a newer revision', () => {
  const result = reduce(posted, cleared)
  expect(result.${field}).toBe(0)
  expect(reduce(result, late)).toBe(result)
})

it('preserves the source record', () => {
  reduce(initial, cleared)
  expect(initial.${field}).toBe(${base})
})`, 'toBe(current)'), index === 4 ? {
      question: 'Would comparing only the value hide a later revision of ' + name + '?',
      reply: 'Revision decides acceptance. The reference check here only proves that stale events leave the current snapshot untouched.',
    } : undefined]);
  });

  const foundation = 'refactor: replace last-write-wins with a scoped snapshot reducer';
  changes.push([root + 'snapshot.ts', foundation, revision(`
type RecordKey = {
  id: string
+  workspace: string
+  revision: number
}

export function reduce<T extends RecordKey>(
  current: T | undefined,
  incoming: T,
): T {
-  if (!current) return incoming
-  return { ...current, ...incoming }
+  if (!current) return incoming
+
+  if (current.workspace !== incoming.workspace) {
+    throw new Error('Workspace mismatch')
+  }
+  if (current.id !== incoming.id) {
+    throw new Error('Record mismatch')
+  }
+
+  if (incoming.revision <= current.revision) {
+    return current
+  }
+  return incoming
}`, 'incoming.revision')]);
  return changes;
}
