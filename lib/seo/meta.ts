import { DISCIPLINE_LABEL } from "@/lib/content/labels";

/**
 * Search snippets. Google shows about 60 characters of a title and about 155 of a description:
 * longer ones are cut mid-word, shorter ones waste the space. The layout appends " · Beazyn"
 * (9 characters), so page titles aim for 51 or fewer.
 */
export const TITLE_MAX = 51;
const DESC_MAX = 155;
const DESC_MIN = 70;

/** A description between 70 and 155 characters: cut at a word (with an ellipsis) or topped up. */
export function metaDescription(text: string | undefined, topUp: string): string {
  let d = (text ?? "").replace(/\s+/g, " ").trim();
  if (d.length > DESC_MAX) {
    const cut = d.slice(0, DESC_MAX - 1);
    d = cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "") + "…";
  }
  if (d.length < DESC_MIN) d = [d, topUp].filter(Boolean).join(d && !/[.!?]$/.test(d) ? ". " : " ");
  return d.length > DESC_MAX ? metaDescription(d, "") : d;
}

const PHRASE: Record<string, string> = {
  web: "website design",
  app: "app design",
  brand: "brand identity",
  ai: "AI",
  campaign: "campaign",
  merch: "merchandise",
  print: "print",
};

/** "ProvidusBank website design case study", falling back to shorter forms when the name is long. */
export function caseTitle(client: string, title: string, disciplines: string[]): string {
  const name = client.replace(/\s*\([^)]*\)/g, "").trim();
  const phrase = PHRASE[disciplines[0]] ?? DISCIPLINE_LABEL[disciplines[0]]?.toLowerCase() ?? "project";
  const multi = name.includes("·");
  const options = [!multi && `${name} ${phrase} case study`, !multi && `${name}: ${phrase}`, title].filter(
    Boolean,
  ) as string[];
  return options.find((t) => t.length <= TITLE_MAX) ?? title.slice(0, TITLE_MAX);
}
