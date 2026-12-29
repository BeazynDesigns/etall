import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { after } from "next/server";
import { reindex } from "@/lib/ai/retrieval";
import { draftTldr } from "@/lib/ai/tldr";

type WebhookPayload = { _id?: string; _type?: string; slug?: string | null };

/**
 * Sanity webhook → on-demand revalidation (brief §10.3).
 * Configure in Sanity: POST https://www.beazyn.com/api/revalidate,
 * projection {_id, _type, "slug": slug.current}, secret = SANITY_REVALIDATE_SECRET.
 * After responding: re-index Signal's retrieval and draft missing TL;DRs (Phase 7).
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ message: "Revalidation is not configured" }, { status: 500 });

  try {
    const { isValidSignature, body } = await parseBody<WebhookPayload>(req, secret, true);
    if (!isValidSignature) return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
    if (!body?._type) return NextResponse.json({ message: "Missing _type" }, { status: 400 });

    const tags = [body._type];
    if (body.slug) tags.push(`${body._type}:${body.slug}`);
    // References (client names on cards, products in case studies) make cross-type staleness likely;
    // content edits are rare, so a broad refresh of related lists is cheap and safe.
    if (["client", "testimonial", "teamMember", "beazifyProduct", "service"].includes(body._type))
      tags.push("caseStudy");
    for (const tag of tags) revalidateTag(tag, "max");

    // Background work after the response: keep Signal's knowledge fresh and draft TL;DRs.
    after(async () => {
      await reindex().catch((e) => console.error("Reindex failed", e));
      if (body._id && (body._type === "caseStudy" || body._type === "article"))
        await draftTldr(body._id.replace(/^drafts\./, "")).catch((e) => console.error("TL;DR failed", e));
    });
    return NextResponse.json({ revalidated: tags });
  } catch (err) {
    console.error("Revalidate webhook failed", err);
    return NextResponse.json({ message: "Error" }, { status: 500 });
  }
}
