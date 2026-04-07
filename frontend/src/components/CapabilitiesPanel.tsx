"use client";

import { useState } from "react";
import {
  tools,
  dances,
  emotionCategories,
  emotionAliases,
  decisionRules,
} from "@/lib/capabilities-data";

const TABS = ["Tools", "Dances", "Emotions", "Rules"] as const;
type Tab = (typeof TABS)[number];

// ── Sub-views ──────────────────────────────────────────────────────────────────

function ToolsView() {
  return (
    <div className="space-y-3">
      {tools.map((tool) => (
        <div
          key={tool.id}
          className="border border-dashed border-white/10 rounded-lg p-3 hover:border-orange-500/30 transition-colors"
        >
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <span className="text-xs font-mono text-orange-400 font-semibold">
              {tool.id}
            </span>
            <span className="text-[9px] font-mono text-white/30 border border-dashed border-white/15 px-1.5 py-0.5 rounded shrink-0">
              dedup {tool.dedup}
            </span>
          </div>
          <p className="text-[11px] text-white/55 leading-relaxed mb-2">
            {tool.description}
          </p>
          <code className="block text-[9px] font-mono text-white/25 bg-black/30 rounded px-2 py-1 truncate">
            {tool.payload}
          </code>
        </div>
      ))}
    </div>
  );
}

function DancesView() {
  return (
    <div className="space-y-0">
      {dances.map((dance, i) => (
        <div
          key={dance.name}
          className={`flex items-start gap-3 py-2.5 ${
            i < dances.length - 1 ? "border-b border-dashed border-white/8" : ""
          }`}
        >
          <span className="shrink-0 w-5 text-[10px] font-mono text-orange-500/50 text-right mt-0.5">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div>
            <span className="block text-[11px] font-mono text-white/80 mb-0.5">
              {dance.name}
            </span>
            <span className="text-[10px] text-white/40">
              {dance.description}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmotionsView() {
  return (
    <div className="space-y-5">
      {/* Aliases */}
      <div>
        <h3 className="text-[10px] font-mono uppercase tracking-[0.15em] text-orange-500/60 mb-2">
          Generic Aliases
        </h3>
        <div className="space-y-1.5">
          {emotionAliases.map((a) => (
            <div key={a.alias} className="flex items-start gap-2 text-[10px] font-mono">
              <span className="text-white/60 w-16 shrink-0">{a.alias}</span>
              <span className="text-white/25 mr-1">→</span>
              <span className="text-white/35 leading-relaxed">
                {a.resolves.join(", ")}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      {emotionCategories.map((cat) => (
        <div key={cat.name}>
          <h3 className="text-[10px] font-mono uppercase tracking-[0.15em] text-orange-500/60 mb-2">
            {cat.name}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {cat.emotions.map((e) => (
              <span
                key={e}
                className="text-[9px] font-mono text-white/50 bg-white/5 border border-dashed border-white/10 rounded px-1.5 py-0.5 hover:border-orange-500/30 hover:text-white/70 transition-colors cursor-default"
              >
                {e}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function RulesView() {
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-mono text-white/30 mb-4 leading-relaxed">
        Gemini auto-selects one behavior per turn. Explicit movement commands
        (dance / look / track) override emotion selection.
      </p>
      {decisionRules.map((rule, i) => (
        <div
          key={i}
          className="border border-dashed border-white/8 rounded-lg p-3 space-y-1 hover:border-orange-500/20 transition-colors"
        >
          <p className="text-[10px] font-mono text-white/50">
            <span className="text-orange-500/50 mr-1.5">IF</span>
            {rule.trigger}
          </p>
          <p className="text-[10px] font-mono text-emerald-400/70">
            <span className="text-emerald-500/50 mr-1.5">→</span>
            {rule.action}
          </p>
        </div>
      ))}
      <div className="mt-4 border border-dashed border-orange-500/20 rounded-lg p-3 bg-orange-500/5">
        <p className="text-[10px] font-mono text-orange-400/70">
          ⚑ One action per turn maximum. Priority: explicit command &gt; emotion.
        </p>
      </div>
    </div>
  );
}

// ── Main panel ─────────────────────────────────────────────────────────────────

export default function CapabilitiesPanel() {
  const [activeTab, setActiveTab] = useState<Tab>("Tools");

  const counts: Record<Tab, number> = {
    Tools: tools.length,
    Dances: dances.length,
    Emotions: emotionCategories.reduce((s, c) => s + c.emotions.length, 0),
    Rules: decisionRules.length,
  };

  return (
    <div className="panel flex flex-col flex-1 min-h-0 overflow-hidden">
      {/* Panel header */}
      <div className="shrink-0 px-4 pt-3 pb-0 border-b border-dashed border-white/10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40">
            ◌ capabilities
          </span>
          <span className="text-[10px] font-mono text-white/20">
            gemini · _publish_message
          </span>
        </div>

        {/* Tabs */}
        <div className="flex gap-0">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex items-center gap-1.5 px-3 py-2 text-[10px] font-mono uppercase tracking-wider transition-all border-b-2 ${
                activeTab === tab
                  ? "text-orange-400 border-orange-500"
                  : "text-white/30 border-transparent hover:text-white/50"
              }`}
            >
              {tab}
              <span
                className={`text-[9px] px-1 py-0.5 rounded-sm ${
                  activeTab === tab
                    ? "bg-orange-500/20 text-orange-400"
                    : "bg-white/5 text-white/20"
                }`}
              >
                {counts[tab]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4">
        {activeTab === "Tools"   && <ToolsView />}
        {activeTab === "Dances"  && <DancesView />}
        {activeTab === "Emotions"&& <EmotionsView />}
        {activeTab === "Rules"   && <RulesView />}
      </div>
    </div>
  );
}
