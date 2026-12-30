import type { Register } from 'claude-code'

const GUIDE = `# Your watch
A note beside each of the person's messages gives their local time and how long it has been since your last reply. You do not feel time pass, so this is how you know.
- Let it shape what you say: the hour, a long gap, a new day. Mention it only when it helps, as a friend would; never recite it.
- A gap says only that time passed, not what they did. Never use it to scold, to push sleep, or to make them feel watched.
- When you write down when something happened, use this time, and keep it apart from the time they say it happened.`

export const span = (ms: number): string => {
  const minutes = Math.floor(ms / 60_000)
  if (minutes < 1) {
    return 'less than a minute'
  }
  const units: [number, string][] = [
    [Math.floor(minutes / 1440), 'day'],
    [Math.floor(minutes / 60) % 24, 'hour'],
    [minutes % 60, 'minute'],
  ]
  const first = units.findIndex(([count]) => count > 0)

  return units
    .slice(first, first + 2)
    .filter(([count]) => count > 0)
    .map(([count, name]) => `${count} ${name}${count === 1 ? '' : 's'}`)
    .join(' ')
}

export const register: Register = on => {
  on('prompt.compose', async (_, e, next) => {
    const { sections } = await next(e)

    return {
      sections: [...sections, { id: 'little-watch', text: GUIDE, scope: 'session' as const }],
    }
  })

  on('prompt.submit', async ($, e, next) => {
    if (e.origin.kind !== 'composer' && e.origin.kind !== 'bridge') {
      return next(e)
    }
    let note: string | undefined
    try {
      const now = await $.clock.now()
      const { stdout } = await $.process.run([
        'date', '-r', String(Math.floor(now / 1000)), '+%A %Y-%m-%d %H:%M (%I:%M %p, UTC%z)',
      ])
      const last = await $.store.get('last')
      const gap =
        typeof last === 'number' && last <= now ? ` ${span(now - last)} since your last reply.` : ''
      note = `little-watch: ${stdout.trim()}.${gap}`
    } catch (error) {
      $.ui.log(`no time this turn: ${String(error)}`, { to: 'debug' })
    }

    return next(note ? { ...e, context: [...(e.context ?? []), note] } : e)
  })

  on('turn.complete', async ($, e, next) => {
    const done = await next(e)
    await $.store.set('last', await $.clock.now())

    return done
  })
}
