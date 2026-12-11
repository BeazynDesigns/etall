"use client";

import { useRef, useState } from "react";
import { LoopVideo } from "@/components/media/LoopVideo";

/**
 * Showreel strip (brief §5.1): muted loop; "Play reel" opens it full screen with sound
 * and native controls. Only rendered when a reel exists in Site settings.
 */
export function Showreel({ playbackId }: { playbackId: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <section aria-label="Showreel" className="container-site">
      <div
        className="relative aspect-[16/9] overflow-hidden rounded-surface bg-surface md:aspect-[21/9]"
        data-cursor="Play"
      >
        <LoopVideo playbackId={playbackId} className="absolute inset-0 size-full object-cover" />
        <button
          type="button"
          onClick={() => {
            dialog.current?.showModal();
            setOpen(true);
          }}
          className="absolute bottom-4 left-4 flex h-12 pressable items-center gap-3 rounded-pill material pr-5 pl-2 text-small font-medium md:bottom-6 md:left-6"
        >
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-paper text-ink">
            ▶
          </span>
          Play reel
        </button>
      </div>
      <dialog
        ref={dialog}
        aria-label="Showreel"
        onClose={() => setOpen(false)}
        className="m-auto max-h-none w-full max-w-none bg-ink p-0 backdrop:bg-ink/95"
      >
        <div className="relative grid h-dvh place-items-center p-4">
          {open && (
            <video
              controls
              autoPlay
              playsInline
              className="max-h-full w-full max-w-6xl"
              poster={`https://image.mux.com/${playbackId}/thumbnail.webp?width=1920`}
            >
              <source src={`https://stream.mux.com/${playbackId}/high.mp4`} type="video/mp4" />
            </video>
          )}
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="absolute top-4 right-4 h-11 pressable rounded-pill bg-paper/10 px-5 text-small text-paper"
          >
            Close
          </button>
        </div>
      </dialog>
    </section>
  );
}
