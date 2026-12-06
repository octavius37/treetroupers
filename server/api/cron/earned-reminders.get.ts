import { serverSupabaseServiceRole } from '#supabase/server'

// Monthly, run by Vercel Cron (vercel.json): reminds members who log earned
// trees (Ecosia and similar apps) to log this month's. Who gets one is decided
// by earned_tree_reminder_recipients() in
// 20261206110000_earned_tree_reminders.sql; members switch it off on their
// profile. Each member is reminded at most once in 20 days, so a retried run
// sends nothing twice.
//
// Vercel sends `Authorization: Bearer $CRON_SECRET`; without CRON_SECRET set
// the job refuses to run.
export default defineEventHandler(async (event) => {
  const secret = process.env.CRON_SECRET
  if (!secret) { throw createError({ statusCode: 503, message: 'CRON_SECRET is not set' }) }
  if (getHeader(event, 'authorization') !== `Bearer ${secret}`) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }

  const client = serverSupabaseServiceRole(event)
  const { data, error } = await client.rpc('earned_tree_reminder_recipients')
  if (error) { throw createError({ statusCode: 500, message: error.message }) }

  const recipients = (data ?? []) as { profile_id: string, email: string, display_name: string | null }[]
  const siteUrl = useRuntimeConfig(event).public.siteUrl
  const byEmail = new Map(recipients.map(r => [r.email, r.profile_id]))

  const sent = await sendEmails(recipients.map(r => ({
    to: r.email,
    subject: 'Time to log your earned trees',
    text: earnedReminderText(r.display_name, siteUrl),
  })))

  const sentIds = sent.map(e => byEmail.get(e.to)).filter((id): id is string => Boolean(id))
  if (sentIds.length) {
    const { error: updateError } = await client
      .from('profiles')
      .update({ earned_reminder_sent_at: new Date().toISOString() })
      .in('id', sentIds)
    if (updateError) { throw createError({ statusCode: 500, message: updateError.message }) }
  }

  return { recipients: recipients.length, sent: sentIds.length }
})

function earnedReminderText(name: string | null, siteUrl: string) {
  return `Hi ${name || 'there'},

A new month has started: a good moment to log the trees you've earned through apps like Ecosia.

Take a screenshot of your app's tree counter, then log the trees you've earned since your last log:
${siteUrl}/dashboard/plant-earned

Each approved tree earns you 2 points.

You're getting this because you've logged earned trees before. To stop these reminders, switch them off on your profile:
${siteUrl}/dashboard/profile

Happy planting,
the tree troupe team
`
}
