"use client";

import { useState } from "react";
import type { AgentStep } from "@/lib/agent-types";

const AGENT_META: Record<
  string,
  { icon: string; color: string; bg: string; border: string }
> = {
  "router": {
    icon: "⇢",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
  },
  "data-agent": {
    icon: "⊞",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/20",
  },
  "doc-agent": {
    icon: "⊡",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
  },
  "confidence-agent": {
    icon: "◎",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
  },
  "synthesis-agent": {
    icon: "✦",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
  },
};

function StepRow({ step, index }: { step: AgentStep; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const meta = AGENT_META[step.agent] ?? {
    icon: "◇",
    color: "text-neutral-400",
    bg: "bg-neutral-500/10",
    border: "border-neutral-500/20",
  };

  return (
    <div className={`rounded-lg border ${meta.border} ${meta.bg} overflow-hidden`}>
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-white/5 transition-colors"
      >
        {/* Step number */}
        <span className="text-xs font-mono text-neutral-500 w-4 shrink-0">
          {index + 1}
        </span>
        {/* Icon */}
        <span className={`text-base font-bold ${meta.color} w-5 text-center shrink-0`}>
          {meta.icon}
        </span>
        {/* Label */}
        <span className={`text-sm font-medium ${meta.color} flex-1`}>
          {step.label}
        </span>
        {/* Duration */}
        <span className="text-xs text-neutral-500 font-mono shrink-0">
          {step.durationMs}ms
        </span>
        {/* Expand chevron */}
        <span
          className={`text-neutral-500 text-xs transition-transform duration-200 ${
            expanded ? "rotate-180" : ""
          }`}
        >
          ▾
        </span>
      </button>

      {expanded && (
        <div className="px-3 pb-3 pt-1 space-y-2 border-t border-white/5">
          <div>
            <p className="text-xs text-neutral-500 mb-0.5 font-medium uppercase tracking-wide">
              Input
            </p>
            <p className="text-xs text-neutral-300 font-mono bg-neutral-900/50 rounded px-2 py-1.5">
              {step.input}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 mb-0.5 font-medium uppercase tracking-wide">
              Output
            </p>
            <p className="text-xs text-neutral-300 font-mono bg-neutral-900/50 rounded px-2 py-1.5">
              {step.output}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function ReasoningTrace({ steps }: { steps: AgentStep[] }) {
  const [open, setOpen] = useState(false);
  const totalMs = steps.reduce((s, step) => s + step.durationMs, 0);

  return (
    <div className="rounded-xl border border-neutral-700/50 bg-neutral-900/50 overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">
            Reasoning Trace
          </span>
          <span className="text-xs text-neutral-600">
            {steps.length} agents · {totalMs}ms total
          </span>
        </div>
        <div className="flex items-center gap-3">
          {/* Agent pipeline mini-icons */}
          <div className="flex items-center gap-1">
            {steps.map((step, i) => {
              const meta = AGENT_META[step.agent];
              return (
                <span key={i} className={`text-xs ${meta?.color ?? "text-neutral-400"}`}>
                  {meta?.icon ?? "◇"}
                </span>
              );
            })}
          </div>
          <span
            className={`text-neutral-500 text-xs transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          >
            ▾
          </span>
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-2 border-t border-neutral-700/30">
          {/* Pipeline connector line */}
          <div className="flex items-center gap-1 py-2">
            {steps.map((step, i) => {
              const meta = AGENT_META[step.agent];
              return (
                <div key={i} className="flex items-center gap-1 flex-1">
                  <div
                    className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${meta?.bg} ${meta?.color} border ${meta?.border} whitespace-nowrap`}
                  >
                    <span>{meta?.icon}</span>
                    <span>{step.agent}</span>
                  </div>
                  {i < steps.length - 1 && (
                    <span className="text-neutral-600 text-xs flex-1 text-center">→</span>
                  )}
                </div>
              );
            })}
          </div>
          {/* Steps */}
          {steps.map((step, i) => (
            <StepRow key={i} step={step} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
