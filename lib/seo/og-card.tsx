import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/** Shared 1200×630 social card: ink background, the colour logo, one line in the signal gradient. */
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

let logo: Promise<string> | undefined;
const logoSrc = () =>
  (logo ??= readFile(path.join(process.cwd(), "public/brand/beazyn-logo-on-dark.svg")).then(
    (b) => `data:image/svg+xml;base64,${b.toString("base64")}`,
  ));

export async function ogCard({ eyebrow, title, footer }: { eyebrow: string; title: string; footer: string }) {
  const size = title.length > 60 ? 60 : title.length > 36 ? 72 : 88;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#0B0B0C",
        color: "#F4F1EA",
        padding: 72,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- satori renders plain img */}
        <img src={await logoSrc()} height={56} width={103} alt="" />
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#8A8780" }}>
          {eyebrow.toUpperCase()}
        </div>
      </div>
      <div style={{ display: "flex", fontSize: size, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1000 }}>
        {title}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            display: "flex",
            height: 6,
            width: 220,
            borderRadius: 3,
            backgroundImage: "linear-gradient(100deg, #FCAA1D, #D51F76 62%, #A7028A)",
          }}
        />
        <div style={{ display: "flex", fontSize: 26, color: "#8A8780" }}>{footer}</div>
      </div>
    </div>,
    OG_SIZE,
  );
}
