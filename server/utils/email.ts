interface Email {
  to: string
  subject: string
  text: string
}

/**
 * Sends an email through Resend, if it is configured. Returns whether it was
 * sent; never throws, because a notification failing must not undo the action
 * that caused it.
 *
 * RESEND_API_KEY enables sending. RESEND_FROM is the sender, and must be on a
 * domain verified in Resend: the default test sender, onboarding@resend.dev,
 * can only deliver to the Resend account owner's own address.
 */
export async function sendEmail({ to, subject, text }: Email): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) { return false }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || 'tree troupe <onboarding@resend.dev>',
        to,
        subject,
        text,
      }),
    })
    if (!response.ok) {
      console.error('Resend API error:', await response.text())
      return false
    }
    return true
  }
  catch (error) {
    console.error('Could not send email:', error)
    return false
  }
}

// Resend's batch endpoint takes up to 100 emails per request, and by default
// allows 2 requests a second.
const BATCH_SIZE = 100
const BATCH_PAUSE_MS = 600

/**
 * Sends many emails through Resend's batch endpoint, 100 at a time. Returns
 * the emails that were accepted, so the caller can record who was sent one.
 * Like sendEmail, it never throws: a batch that fails is logged and skipped.
 */
export async function sendEmails(emails: Email[]): Promise<Email[]> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey || !emails.length) { return [] }
  const from = process.env.RESEND_FROM || 'tree troupe <onboarding@resend.dev>'

  const sent: Email[] = []
  for (let start = 0; start < emails.length; start += BATCH_SIZE) {
    const batch = emails.slice(start, start + BATCH_SIZE)
    if (start > 0) {
      // oxlint-disable-next-line no-await-in-loop -- stays under Resend's rate limit
      await new Promise(resolve => setTimeout(resolve, BATCH_PAUSE_MS))
    }
    try {
      // oxlint-disable-next-line no-await-in-loop
      const response = await fetch('https://api.resend.com/emails/batch', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(batch.map(({ to, subject, text }) => ({ from, to, subject, text }))),
      })
      if (response.ok) {
        sent.push(...batch)
      }
      else {
        // oxlint-disable-next-line no-await-in-loop
        console.error('Resend batch error:', await response.text())
      }
    }
    catch (error) {
      console.error('Could not send emails:', error)
    }
  }
  return sent
}
