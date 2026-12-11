/**
 * Event tracking (brief §11). Sends to PostHog when it's loaded and consented,
 * otherwise no-ops. Event names are the brief's funnel events.
 */
export type EventName =
  | "cta_start_project"
  | "ai_open"
  | "ai_message"
  | "brief_completed"
  | "call_booked"
  | "spark_generated"
  | "beazify_click"
  | "case_study_complete"
  | "reel_play"
  | "work_filter";

type PostHogLike = { capture: (event: string, props?: Record<string, unknown>) => void };

export function track(event: EventName, props?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  (window as Window & { posthog?: PostHogLike }).posthog?.capture(event, props);
}
