"use client";

import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { useLenis } from "@/components/motion/SmoothScroll";
import { cn } from "@/lib/utils/cn";

/**
 * Bottom sheet on phones, side panel on desktop (same component, two postures).
 * Built on native <dialog>: focus trap, Esc to close, inert background and
 * top-layer stacking come from the platform. Drag the grabber down to dismiss.
 */
export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // Body mounts on first open, so closed sheets add nothing to page-load hydration.
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; dy: number } | null>(null);
  const lenis = useLenis();
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      lenis?.stop();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open, lenis]);

  // Native close (Esc, form method=dialog) → sync parent state + resume scroll.
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const handle = () => {
      lenis?.start();
      onClose();
    };
    d.addEventListener("close", handle);
    return () => d.removeEventListener("close", handle);
  }, [onClose, lenis]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { y: e.clientY, dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !panel.current) return;
    drag.current.dy = Math.max(0, e.clientY - drag.current.y);
    panel.current.style.transition = "none";
    panel.current.style.transform = `translateY(${drag.current.dy}px)`;
  };
  const onPointerUp = () => {
    if (!drag.current || !panel.current) return;
    const { dy } = drag.current;
    drag.current = null;
    panel.current.style.transition = "";
    panel.current.style.transform = "";
    if (dy > 110) ref.current?.close();
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      className="sheet"
      onClick={(e) => {
        // Click on the backdrop (the dialog itself, outside the panel) closes.
        if (e.target === ref.current) ref.current?.close();
      }}
    >
      <div
        ref={panel}
        className={cn(
          "flex max-h-[92dvh] flex-col rounded-t-[28px] material-thick pb-safe shadow-sheet transition-transform duration-500 ease-out-expo",
          "md:h-full md:max-h-none md:rounded-panel md:pb-0",
          className,
        )}
      >
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="flex cursor-grab touch-none justify-center pt-2.5 pb-1 active:cursor-grabbing md:hidden"
        >
          <span aria-hidden="true" className="h-1.5 w-10 rounded-pill bg-fg/25" />
        </div>
        <header className="flex items-start gap-4 px-5 pt-2 pb-4 md:px-6 md:pt-6">
          <div className="flex-1">
            <h2 id={titleId} className="text-h3">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1 text-small text-muted">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="grid size-11 shrink-0 pressable place-items-center rounded-pill bg-fg/10 hover:bg-fg/15"
          >
            <span className="sr-only">Close</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
              <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6 md:px-6" data-lenis-prevent>
          {mounted && children}
        </div>
      </div>
    </dialog>
  );
}
