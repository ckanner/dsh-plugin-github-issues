import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setImmediate } from 'node:timers/promises'
import { GitHubStore } from '../src/client/store.ts'
import type { ClientContext } from '../src/client/context.ts'

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(done => { resolve = done })
  return { promise, resolve }
}

test('a late mount cannot discover Remote or revive an unloaded panel', async () => {
  const mounting = deferred<undefined>()
  let reads = 0
  const ctx = { get: () => { reads += 1 } } as unknown as ClientContext
  const store = new GitHubStore(ctx, { getService: () => undefined }, mounting.promise)
  store.start()
  store.stop()
  mounting.resolve(undefined)
  await setImmediate()
  assert.equal(reads, 0)
})

test('stopping during bootstrap cancels sidebar and prevents late polling', async t => {
  const status = deferred<unknown>()
  const api = {
    status: () => status.promise,
    catalog: async () => ({ ok: true, value: { orgs: [] } }),
    loadPrefs: async () => ({ ok: true, value: {} }),
    listIssues: async () => ({ ok: true, value: {} }),
  }
  const ctx = { get: () => api } as unknown as ClientContext
  let opens = 0
  const store = new GitHubStore(ctx, { getService: name => name === 'sidebarRight' ? { openTab: () => { opens += 1 } } : undefined }, Promise.resolve(undefined))
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] })
  const interval = t.mock.method(globalThis, 'setInterval')
  store.start()
  await setImmediate()
  store.openInSidebar()
  store.stop()
  status.resolve({ ok: true, value: { config: { pollSeconds: 90 } } })
  await setImmediate()
  t.mock.timers.tick(100)
  assert.equal(opens, 0)
  assert.equal(interval.mock.callCount(), 0)
})
