import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import handler from '~~/server/api/cron/earned-reminders.get'
import { captureError, createTestEvent, setHeaders } from '../../helpers/nitro'
import { createSupabaseMock } from '../../helpers/supabase-mock'
import { serverSupabaseServiceRole } from '../../mocks/supabase-server'

const RECIPIENTS = [
  { profile_id: 'p1', email: 'ada@example.com', display_name: 'Ada' },
  { profile_id: 'p2', email: 'bo@example.com', display_name: null },
]

const sendEmails = vi.fn()
const realSendEmails = globalThis.sendEmails

function withRecipients(data = RECIPIENTS) {
  const supabase = createSupabaseMock({
    'rpc:earned_tree_reminder_recipients': { data },
    'profiles': { data: null },
  })
  vi.mocked(serverSupabaseServiceRole).mockReturnValue(supabase.client as never)
  return supabase
}

beforeEach(() => {
  vi.mocked(serverSupabaseServiceRole).mockReset()
  vi.stubEnv('CRON_SECRET', 'cron-secret')
  sendEmails.mockReset().mockImplementation(async (emails: unknown[]) => emails)
  Object.assign(globalThis, { sendEmails })
})

afterEach(() => {
  vi.unstubAllEnvs()
  Object.assign(globalThis, { sendEmails: realSendEmails })
})

describe('GET /api/cron/earned-reminders', () => {
  it('throws 401 without the secret, before touching anything', async () => {
    const supabase = withRecipients()
    setHeaders({ authorization: 'Bearer wrong' })

    const error = await captureError(() => handler(createTestEvent()))

    expect(error.statusCode).toBe(401)
    expect(supabase.client.rpc).not.toHaveBeenCalled()
    expect(sendEmails).not.toHaveBeenCalled()
  })

  it('emails each recipient and records who was sent one', async () => {
    const supabase = withRecipients()
    setHeaders({ authorization: 'Bearer cron-secret' })

    expect(await handler(createTestEvent())).toEqual({ recipients: 2, sent: 2 })

    const emails = sendEmails.mock.calls[0]![0] as { to: string, subject: string, text: string }[]
    expect(emails.map(e => e.to)).toEqual(['ada@example.com', 'bo@example.com'])
    expect(emails[0]!.text).toContain('Hi Ada,')
    expect(emails[1]!.text).toContain('Hi there,')
    expect(emails[0]!.text).toContain('http://localhost:3000/dashboard/plant-earned')
    expect(emails[0]!.text).toContain('http://localhost:3000/dashboard/profile')

    const update = supabase.callFor('profiles')
    expect(update.operation).toBe('update')
    expect(update.filters).toEqual([{ method: 'in', column: 'id', value: ['p1', 'p2'] }])
  })

  it('records only the emails that were accepted', async () => {
    const supabase = withRecipients()
    sendEmails.mockImplementation(async (emails: { to: string }[]) => emails.slice(1))
    setHeaders({ authorization: 'Bearer cron-secret' })

    expect(await handler(createTestEvent())).toEqual({ recipients: 2, sent: 1 })
    expect(supabase.callFor('profiles').filters).toEqual([{ method: 'in', column: 'id', value: ['p2'] }])
  })

  it('updates nothing when nobody is due a reminder', async () => {
    const supabase = withRecipients([])
    setHeaders({ authorization: 'Bearer cron-secret' })

    expect(await handler(createTestEvent())).toEqual({ recipients: 0, sent: 0 })
    expect(supabase.calls.filter(c => c.table === 'profiles')).toHaveLength(0)
  })
})
