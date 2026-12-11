"use client";

import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { BeazifyDots } from "@/components/layout/BeazifyDots";
import { track } from "@/lib/analytics/track";
import { cn } from "@/lib/utils/cn";

const PRODUCTS = [
  { id: "tee", label: "Tee", slug: "t-shirts" },
  { id: "tote", label: "Tote", slug: "paper-bags" },
  { id: "mug", label: "Mug", slug: "mugs" },
  { id: "card", label: "Card", slug: "business-cards" },
] as const;

const COLORS = [
  { id: "ink", label: "Ink", bg: "#0B0B0C", fg: "text-paper" },
  { id: "paper", label: "Paper", bg: "#F4F1EA", fg: "text-ink" },
  {
    id: "signal",
    label: "Signal",
    bg: "linear-gradient(160deg,#FCAA1D,#D51F76 60%,#A7028A)",
    fg: "text-paper",
  },
] as const;

/** Configurator teaser (brief §7.1): pick a product and colorway, then order it on Beazify. */
export function Configurator({ beazifyBase }: { beazifyBase: string }) {
  const [product, setProduct] = useState<(typeof PRODUCTS)[number]["id"]>("tee");
  const [color, setColor] = useState<(typeof COLORS)[number]["id"]>("ink");
  const p = PRODUCTS.find((x) => x.id === product)!;
  const c = COLORS.find((x) => x.id === color)!;
  const href = (() => {
    const u = new URL(`/products/${p.slug}`, beazifyBase);
    u.searchParams.set("utm_source", "beazyn");
    u.searchParams.set("utm_medium", "referral");
    u.searchParams.set("utm_campaign", "make");
    u.searchParams.set("utm_content", `configurator-${product}-${color}`);
    return u.toString();
  })();

  return (
    <div className="grid gap-6 rounded-card bg-beazify-mist p-5 text-beazify-ink md:grid-cols-2 md:p-10">
      <div
        className="relative grid aspect-square place-items-center overflow-hidden rounded-[18px] bg-white"
        aria-live="polite"
      >
        <span className="sr-only">{`Preview: ${c.label} ${p.label} with the Beazyn logo`}</span>
        <div
          aria-hidden="true"
          className="grid size-full place-items-center transition-all duration-500 ease-out-expo"
        >
          {product === "tee" && (
            <svg viewBox="0 0 400 420" className="w-3/4 drop-shadow-xl">
              <defs>
                <linearGradient id="cfg-sig" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#FCAA1D" />
                  <stop offset=".6" stopColor="#D51F76" />
                  <stop offset="1" stopColor="#A7028A" />
                </linearGradient>
              </defs>
              <path
                d="M120 20 50 60 10 150l60 25 20-40v265h220V135l20 40 60-25-40-90-70-40c-10 25-40 40-80 40s-70-15-80-40z"
                fill={color === "signal" ? "url(#cfg-sig)" : c.bg}
                stroke="#0001"
              />
            </svg>
          )}
          {product === "tote" && (
            <div className="aspect-[5/6] w-1/2 shadow-xl" style={{ background: c.bg }} />
          )}
          {product === "mug" && (
            <div
              className="aspect-[4/5] w-2/5 rounded-t-[8px] rounded-b-[24px] shadow-xl"
              style={{ background: c.bg }}
            />
          )}
          {product === "card" && (
            <div className="aspect-[1.75] w-2/3 rounded-[8px] shadow-xl" style={{ background: c.bg }} />
          )}
          <div
            className={cn(
              "absolute",
              c.fg,
              product === "tee" ? "top-[38%] w-[18%]" : product === "card" ? "w-[30%]" : "w-[22%]",
            )}
          >
            <Logo variant={color === "signal" ? "mark-mono" : "mark"} className="h-auto w-full" decorative />
          </div>
        </div>
        <span className="absolute top-4 left-4 flex items-center gap-2 label-mono">
          Made real by Beazify <BeazifyDots />
        </span>
      </div>
      <div className="flex flex-col justify-between gap-8">
        <div className="flex flex-col gap-6">
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 label-mono">Product</legend>
            <div className="flex flex-wrap gap-2">
              {PRODUCTS.map((x) => (
                <label
                  key={x.id}
                  className={cn(
                    "inline-flex h-11 pressable cursor-pointer items-center rounded-pill border px-5 text-small has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-signal-violet",
                    product === x.id
                      ? "border-beazify-ink bg-beazify-ink text-white"
                      : "border-beazify-ink/20",
                  )}
                >
                  <input
                    type="radio"
                    name="cfg-product"
                    value={x.id}
                    checked={product === x.id}
                    onChange={() => setProduct(x.id)}
                    className="sr-only"
                  />
                  {x.label}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 label-mono">Colorway</legend>
            <div className="flex flex-wrap gap-3">
              {COLORS.map((x) => (
                <label
                  key={x.id}
                  className={cn(
                    "flex pressable cursor-pointer items-center gap-2 rounded-pill border p-1 pr-4 text-small has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-signal-violet",
                    color === x.id ? "border-beazify-ink" : "border-beazify-ink/20",
                  )}
                >
                  <input
                    type="radio"
                    name="cfg-color"
                    value={x.id}
                    checked={color === x.id}
                    onChange={() => setColor(x.id)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="border-black/10 size-8 rounded-full border"
                    style={{ background: x.bg }}
                  />
                  {x.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <a
          href={href}
          onClick={() => track("beazify_click", { from: "configurator", product, color })}
          className="inline-flex h-14 pressable items-center justify-center rounded-pill bg-beazify-ink px-7 text-body text-white"
        >
          Make this on Beazify ↗
        </a>
      </div>
    </div>
  );
}
