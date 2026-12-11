import { connection } from "next/server";
import { Suspense } from "react";
import { NextStudio } from "next-sanity/studio";
import { isSanityConfigured } from "@/lib/sanity/env";
import config from "@/sanity.config";

export { metadata, viewport } from "next-sanity/studio";

/**
 * Marks the Studio route as request-time. The Studio is an admin tool, so there's
 * nothing to gain from prerendering it, and its catch-all params would otherwise
 * block the site-wide icon metadata during the build.
 */
async function RequestTime() {
  await connection();
  return null;
}

/** Embedded Sanity Studio (brief §10.1). Sanity handles sign-in. */
export default function StudioPage() {
  return (
    <>
      <Suspense>
        <RequestTime />
      </Suspense>
      {isSanityConfigured ? (
        <NextStudio config={config} />
      ) : (
        <main id="main" className="grid min-h-dvh place-items-center p-8 text-center">
          <div className="max-w-md space-y-4">
            <h1 className="text-h3">Studio isn&apos;t connected yet</h1>
            <p className="text-muted">
              Set <code className="font-mono">NEXT_PUBLIC_SANITY_PROJECT_ID</code> in{" "}
              <code className="font-mono">.env.local</code>, then restart the dev server.
            </p>
          </div>
        </main>
      )}
    </>
  );
}
