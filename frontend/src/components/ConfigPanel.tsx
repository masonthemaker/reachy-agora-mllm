"use client";

import { useState, useEffect, useRef } from "react";

export default function ConfigPanel() {
  const [prompt, setPrompt] = useState("");
  const [original, setOriginal] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [error, setError] = useState("");
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetch("/api/config/prompt")
      .then((r) => r.json())
      .then((d: { content: string }) => {
        setPrompt(d.content);
        setOriginal(d.content);
      })
      .catch(() => setError("Could not load prompt.txt"))
      .finally(() => setLoading(false));
  }, []);

  const isDirty = prompt !== original;

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/config/prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: prompt }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error ?? "Save failed");
      setOriginal(prompt);
      if (savedTimer.current) clearTimeout(savedTimer.current);
      setSavedMsg("Saved ✓");
      savedTimer.current = setTimeout(() => setSavedMsg(""), 2500);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const reset = () => setPrompt(original);

  return (
    <div className="panel flex flex-col min-h-0 overflow-hidden" style={{ height: "280px" }}>
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-4 pt-3 pb-2 border-b border-dashed border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40">
            ◌ agent prompt
          </span>
          {isDirty && (
            <span className="text-[9px] font-mono text-orange-400/60 border border-dashed border-orange-500/30 px-1.5 py-0.5 rounded-sm">
              unsaved
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {error && (
            <span className="text-[10px] font-mono text-red-400">{error}</span>
          )}
          {savedMsg && (
            <span className="text-[10px] font-mono text-emerald-400">{savedMsg}</span>
          )}
          {isDirty && (
            <button
              onClick={reset}
              className="text-[10px] font-mono uppercase tracking-wider px-2 py-1 text-white/30 hover:text-white/60 transition-colors"
            >
              Reset
            </button>
          )}
          <button
            onClick={save}
            disabled={saving || !isDirty}
            className="text-[10px] font-mono uppercase tracking-wider px-3 py-1.5 border border-dashed border-orange-500/40 text-orange-400/80 hover:bg-orange-500/10 hover:border-orange-500/60 rounded transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {/* Textarea */}
      <div className="flex-1 min-h-0 p-3">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <span className="text-[10px] font-mono text-white/20 animate-pulse">
              Loading prompt.txt…
            </span>
          </div>
        ) : (
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            spellCheck={false}
            className="w-full h-full bg-black/20 border border-dashed border-white/8 rounded-lg p-3 text-[10px] font-mono text-white/65 resize-none focus:outline-none focus:border-orange-500/35 transition-colors leading-relaxed"
            placeholder="Enter agent system prompt…"
          />
        )}
      </div>

      {/* Footer hint */}
      <div className="shrink-0 px-4 pb-2">
        <p className="text-[9px] font-mono text-white/20">
          prompt.txt · changes apply on next agent start
        </p>
      </div>
    </div>
  );
}
