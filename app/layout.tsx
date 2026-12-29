import type { Metadata, Viewport } from "next";
import { site } from "@/lib/site";
import { fontVariables } from "./fonts";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Beazyn: Branding, Web & App Design Agency in Lagos",
    template: "%s · Beazyn",
  },
  description: site.description,
  applicationName: site.name,
  // Search Console / Bing Webmaster ownership: set these in the host's environment.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_US",
    url: site.url,
  },
  twitter: { card: "summary_large_image", site: "@beazyn2" },
  formatDetection: { telephone: false },
  appleWebApp: { capable: true, title: site.name, statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#fbfaf7",
  colorScheme: "dark light",
  viewportFit: "cover", // OS posture: draw under the notch, pad with safe-area insets
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-US" className={fontVariables}>
      <body className="min-h-dvh">
        {/* Site chrome (skip link, Lenis, nav) lives in the (site) and (internal) layouts,
            so the embedded Sanity Studio at /studio-admin runs without it. */}
        {children}
      </body>
    </html>
  );
}
