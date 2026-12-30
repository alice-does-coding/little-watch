import { expect, test } from 'claude-code/testing'

import { span } from './register'

test('spans read plainly', () => {
  const minute = 60_000
  expect(span(5_000)).toBe('less than a minute')
  expect(span(minute)).toBe('1 minute')
  expect(span(135 * minute)).toBe('2 hours 15 minutes')
  expect(span(1440 * minute + 5 * minute)).toBe('1 day')
  expect(span(3 * 1440 * minute + 60 * minute)).toBe('3 days 1 hour')
})

test('a message carries the time and the gap; a notification does not', async ($: any, on: any) => {
  let now = 1_000_000_000_000
  const kept: Record<string, unknown> = {}
  const got: any[] = []
  on('clock.now', () => ({ value: now }))
  on('store.get', (_: unknown, e: any) => ({ value: kept[e.key] }))
  on('store.set', (_: unknown, e: any) => { kept[e.key] = e.value; return { value: undefined } })
  on('process.run', () => ({ value: { exitCode: 0, stdout: 'Sunday 7 PM\n', stderr: '' } }))
  on('prompt.submit', (_: unknown, e: any) => { got.push(e); return { text: e.text } })
  await $.prompt.submit({ text: 'hi', wait: false, origin: { kind: 'composer' } })
  expect(got.at(-1).context.at(-1)).toBe('little-watch: Sunday 7 PM.')
  kept.last = now
  now += 90 * 60_000
  await $.prompt.submit({ text: 'back', wait: false, origin: { kind: 'composer' } })
  expect(got.at(-1).context.at(-1)).toBe('little-watch: Sunday 7 PM. 1 hour 30 minutes since your last reply.')
  await $.prompt.submit({ text: 'x', wait: false, origin: { kind: 'task-notification' } })
  expect(got.at(-1).context ?? 'none').toBe('none')
})
