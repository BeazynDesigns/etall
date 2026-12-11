import "server-only";

/** Server-side integrations. Each is optional; features degrade to an honest fallback without them. */
export const env = {
  resendKey: process.env.RESEND_API_KEY,
  resendFrom: process.env.RESEND_FROM ?? "Beazyn <studio@beazyn.com>",
  resendNewsletterSegment: process.env.RESEND_NEWSLETTER_SEGMENT_ID,
  leadAlertTo: process.env.LEAD_ALERT_EMAIL,
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  upstashUrl: process.env.UPSTASH_REDIS_REST_URL,
  upstashToken: process.env.UPSTASH_REDIS_REST_TOKEN,
  turnstileSecret: process.env.TURNSTILE_SECRET_KEY,
  slackWebhook: process.env.SLACK_LEADS_WEBHOOK_URL,
};
