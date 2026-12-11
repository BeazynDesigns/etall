import { getServices } from "@/lib/content";
import { getSettings } from "@/lib/content/settings";

/** llms.txt (brief §11): a plain description so AI search tools describe Beazyn correctly. */
export async function GET() {
  const [s, services] = await Promise.all([getSettings(), getServices()]);
  const body = `# Beazyn

> Beazyn is a brand and technology studio in Lagos, Nigeria. It designs brands, builds websites, apps and AI products, and makes physical products through its sister company Beazify. Its studio is in Ikeja, Lagos, and it works with clients in person and remotely.

Legal name: ${s.legalName}
Email: ${s.email}
Location: ${[s.address.street, s.address.locality, s.address.region, s.address.country].join(", ")}

## Services
${(services.length ? services.map((x) => `- [${x.title}](https://beazyn.com/services/${x.slug}): ${x.promise}`) : ["- Brand strategy & identity", "- Web, app & product", "- AI products & automation", "- Campaigns & growth", "- Print & merchandise (with Beazify)"]).join("\n")}

## Key pages
- [Work](https://beazyn.com/work): case studies
- [Make](https://beazyn.com/make): print and merchandise with Beazify
- [Start a project](https://beazyn.com/start)
- [Contact](https://beazyn.com/contact)

## Beazify
${s.beazify.oneLiner} ${s.beazify.url}
`;
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
