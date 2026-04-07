"use client";

import { useEffect, useRef } from "react";

interface Props {
  logs: string[];
}

function colorize(line: string): { prefix: string; body: string; type: "ts" | "action" | "error" | "default" } {
  const iso = /^\[[\d\-T:.Z]+\]/;
  const match = line.match(iso);
  if (!match) return { prefix: "", body: line, type: "default" };

  const prefix = match[0];
  const body = line.slice(prefix.length).trim();
  let type: "ts" | "action" | "error" | "default" = "ts";

  if (/error|failed|disconnect/i.test(body)) type = "error";
  else if (/joined|connected|published|agent/i.test(body)) type = "action";

  return { prefix, body, type };
}

export default function LogPanel({ logs }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="panel flex flex-col flex-[2] min-h-0 overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-4 pt-3 pb-2 border-b border-dashed border-white/10">
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40">
          ◌ log console
        </span>
        <span className="text-[10px] font-mono text-white/25">
          {logs.length} entries
        </span>
      </div>

      {/* Scrollable log area */}
      <div
        ref={containerRef}
        className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-0.5"
      >
        {logs.length === 0 ? (
          <p className="text-[11px] font-mono text-white/20 italic">
            Waiting for events…
          </p>
        ) : (
          logs.map((line, i) => {
            const { prefix, body, type } = colorize(line);
            return (
              <div key={i} className="flex gap-2 font-mono text-[10px] leading-relaxed">
                {prefix && (
                  <span className="shrink-0 text-white/20 select-none">{prefix}</span>
                )}
                <span
                  className={
                    type === "error"
                      ? "text-red-400"
                      : type === "action"
                      ? "text-emerald-400"
                      : "text-white/55"
                  }
                >
                  {body || line}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
