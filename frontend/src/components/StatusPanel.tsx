"use client";

import Image from "next/image";
import { RefObject } from "react";

interface Props {
  status: string;
  connected: boolean;
  videoContainerRef: RefObject<HTMLDivElement | null>;
}

function CornerBrackets() {
  return (
    <>
      <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-orange-500 z-10" />
      <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-orange-500 z-10" />
      <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-orange-500 z-10" />
      <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-orange-500 z-10" />
    </>
  );
}

export default function StatusPanel({ status, connected, videoContainerRef }: Props) {
  return (
    <div className="panel p-4 flex flex-col gap-3 flex-[3] min-h-0">

      {/* Panel header */}
      <div className="flex items-center justify-between shrink-0">
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40">
          ◌ reachy status
        </span>
        <div className="flex items-center gap-2">
          {connected ? (
            <span className="flex items-center gap-1.5 text-[10px] font-mono text-orange-400 border border-dashed border-orange-500/40 px-2 py-0.5 rounded-sm">
              <span className="w-1 h-1 rounded-full bg-orange-400 animate-ping inline-block" />
              LIVE
            </span>
          ) : (
            <span className="text-[10px] font-mono text-white/25 border border-dashed border-white/15 px-2 py-0.5 rounded-sm">
              OFFLINE
            </span>
          )}
        </div>
      </div>

      {/* Visual area — robot image + video feed layered */}
      <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden bg-black/30 scanlines">

        {/* ── Robot avatar (visible when not connected) ── */}
        <div
          className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ${
            connected ? "opacity-0 scale-95 pointer-events-none" : "opacity-100 scale-100"
          }`}
        >
          {/* Faint radial glow behind robot */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-48 h-48 rounded-full bg-orange-500/5 blur-3xl" />
          </div>
          <div className="relative w-44 h-44 robot-glow">
            <Image
              src="/reachy-mini-cartoon.png"
              alt="Reachy Mini"
              fill
              className="object-contain"
              priority
            />
          </div>
        </div>

        {/* ── Live video feed (visible when connected) ── */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            connected ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* Agora renders into this div */}
          <div ref={videoContainerRef} className="w-full h-full" />

          {/* HUD overlays */}
          <div className="absolute top-2 left-2 z-20 pointer-events-none">
            <span className="text-[9px] font-mono text-orange-400/50 tracking-widest">
              FEED:00 · 4:3
            </span>
          </div>
          <div className="absolute top-2 right-2 z-20 pointer-events-none">
            <span className="text-[9px] font-mono text-orange-400/50 tracking-widest">
              CH:REACHY
            </span>
          </div>
          <div className="absolute bottom-2 left-2 z-20 pointer-events-none">
            <span className="text-[9px] font-mono text-white/20 tracking-widest">
              ◈ CAM·01
            </span>
          </div>
        </div>

        {/* Corner brackets always visible on the visual area */}
        <CornerBrackets />
      </div>

      {/* Status row */}
      <div className="shrink-0 border-t border-dashed border-white/10 pt-3">
        <p className="text-[11px] font-mono text-white/50 truncate leading-none">
          <span className="text-orange-500/70 mr-1">›</span>
          {status}
        </p>
      </div>
    </div>
  );
}
