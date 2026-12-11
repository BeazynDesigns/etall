"use client";

import { useEffect, useRef, useState } from "react";
import { FINE_POINTER, useMedia } from "@/lib/hooks/useMedia";

/**
 * Desktop cursor (brief §4.5): a dot that tracks the pointer exactly and grows into
 * a label over elements with data-cursor="View" | "Drag" | "Play".
 * Only for fine pointers with motion allowed; the native cursor returns over form fields.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const fine = useMedia(FINE_POINTER);
  const calm = useMedia("(prefers-reduced-motion: reduce)", true);
  const enabled = fine && !calm;

  useEffect(() => {
    const el = dot.current;
    if (!enabled || !el) return;
    document.documentElement.classList.add("has-cursor");

    let frame = 0;
    let px = -100,
      py = -100;
    const render = () => {
      frame = 0;
      el.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    };
    const onMove = (e: PointerEvent) => {
      el.dataset.hidden = "false";
      px = e.clientX;
      py = e.clientY;
      if (!frame) frame = requestAnimationFrame(render);
      const target = (e.target as Element | null)?.closest<HTMLElement>("[data-cursor]");
      setLabel(target?.dataset.cursor ?? null);
      el.dataset.hover = String(
        Boolean((e.target as Element | null)?.closest("a, button, [role=button], summary, label")),
      );
      el.dataset.text = String(
        Boolean((e.target as Element | null)?.closest("input, textarea, select, [contenteditable]")),
      );
    };
    const onLeave = () => (el.dataset.hidden = "true");
    const onEnter = () => (el.dataset.hidden = "false");
    const onDown = () => (el.dataset.down = "true");
    const onUp = () => (el.dataset.down = "false");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerenter", onEnter);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerenter", onEnter);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div
      ref={dot}
      aria-hidden="true"
      className="cursor"
      data-hidden="true"
      data-label={label ? "true" : "false"}
    >
      <span className="cursor__body">
        <span className="cursor__label">{label}</span>
      </span>
    </div>
  );
}
