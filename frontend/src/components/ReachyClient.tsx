"use client";

import { useAgoraRTC } from "@/hooks/useAgoraRTC";
import StatusPanel from "./StatusPanel";
import LogPanel from "./LogPanel";
import CapabilitiesPanel from "./CapabilitiesPanel";
import ConfigPanel from "./ConfigPanel";

export default function ReachyClient() {
  const { status, logs, connected, videoContainerRef, leave } = useAgoraRTC();

  return (
    <div className="h-screen flex flex-col p-4 gap-3 overflow-hidden">

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <header className="panel shrink-0 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Orange diamond accent */}
          <span className="text-orange-500 text-sm leading-none">◈</span>
          <div>
            <span className="font-mono text-sm font-semibold tracking-widest text-white/90 uppercase">
              Reachy Mini
            </span>
            <span className="font-mono text-[10px] text-white/30 ml-3 tracking-widest">
              AGORA · GEMINI LIVE
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Connection status */}
          <div className="flex items-center gap-2">
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                connected ? "bg-emerald-400 animate-pulse" : "bg-white/20"
              }`}
            />
            <span
              className={`text-[10px] font-mono uppercase tracking-widest ${
                connected ? "text-emerald-400" : "text-white/30"
              }`}
            >
              {connected ? "Connected" : "Offline"}
            </span>
          </div>

          {/* Dotted separator */}
          <div className="w-px h-4 bg-white/10" />

          {/* Disconnect button */}
          {connected ? (
            <button
              onClick={leave}
              className="text-[10px] font-mono uppercase tracking-wider px-3 py-1.5 border border-dashed border-red-500/40 text-red-400/80 hover:bg-red-500/10 hover:border-red-500/60 rounded transition-all"
            >
              Disconnect
            </button>
          ) : (
            <span className="text-[10px] font-mono text-white/20 border border-dashed border-white/10 px-3 py-1.5 rounded">
              Initializing…
            </span>
          )}
        </div>
      </header>

      {/* ── Main grid ────────────────────────────────────────────────────── */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-3">

        {/* Left column: Status + Logs */}
        <div className="flex flex-col gap-3 min-h-0">
          <StatusPanel
            status={status}
            connected={connected}
            videoContainerRef={videoContainerRef}
          />
          <LogPanel logs={logs} />
        </div>

        {/* Right column: Capabilities + Config */}
        <div className="flex flex-col gap-3 min-h-0">
          <CapabilitiesPanel />
          <ConfigPanel />
        </div>
      </div>

    </div>
  );
}
