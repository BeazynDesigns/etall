import { ImageResponse } from "next/og";
import { getSpark } from "@/lib/ai/spark-store";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Brand Spark result by Beazyn";

/** Social card for a shared Brand Spark (brief §6.3, next/og). */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getSpark(id);
  const dirs = s?.directions ?? [];
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#0B0B0C",
        color: "#F4F1EA",
        padding: 64,
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", fontSize: 24, letterSpacing: 4, color: "#8A8780" }}>
        BRAND SPARK · BEAZYN
      </div>
      <div style={{ display: "flex", fontSize: 96, letterSpacing: -3 }}>{s?.input.name ?? "Brand Spark"}</div>
      <div style={{ display: "flex", gap: 24 }}>
        {dirs.map((d) => (
          <div key={d.name} style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
            <div style={{ display: "flex", height: 90 }}>
              {d.palette.map((c) => (
                <div key={c} style={{ flex: 1, background: c }} />
              ))}
            </div>
            <div style={{ display: "flex", fontSize: 28 }}>{d.name}</div>
          </div>
        ))}
      </div>
    </div>,
    size,
  );
}
