"use client";

import type { ConfidenceBreakdown } from "@/lib/agent-types";

const LABEL_COLORS = {
  High: { bar: "bg-emerald-500", text: "text-emerald-400", border: "border-emerald-500/30", bg: "bg-emerald-500/10" },
  Medium: { bar: "bg-amber-500", text: "text-amber-400", border: "border-amber-500/30", bg: "bg-amber-500/10" },
  Low: { bar: "bg-red-500", text: "text-red-400", border: "border-red-500/30", bg: "bg-red-500/10" },
};

function MiniBar({ value, label }: { value: number; label: string }) {
  const pct = Math.round(value * 100);
  const color =
    pct >= 75 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-neutral-400 w-36 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-neutral-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-neutral-400 w-8 text-right">{pct}%</span>
    </div>
  );
}

export function ConfidenceMeter({
  confidence,
}: {
  confidence: ConfidenceBreakdown;
}) {
  const colors = LABEL_COLORS[confidence.label];
  const pct = Math.round(confidence.overall * 100);

  return (
    <div className={`rounded-xl border ${colors.border} ${colors.bg} p-4 space-y-3`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-neutral-200">
          Answer Confidence
        </span>
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${colors.bar} animate-pulse`}
          />
          <span className={`text-sm font-bold ${colors.text}`}>
            {confidence.label} — {pct}%
          </span>
        </div>
      </div>

      {/* Overall bar */}
      <div className="h-2 bg-neutral-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${colors.bar}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Breakdown */}
      <div className="space-y-1.5 pt-1">
        <MiniBar value={confidence.dataCompleteness} label="Data completeness" />
        <MiniBar value={confidence.sourceAlignment} label="Source alignment" />
        <MiniBar value={confidence.querySpecificity} label="Query specificity" />
      </div>

      {/* Caveats */}
      {confidence.caveats.length > 0 && (
        <div className="pt-1 border-t border-neutral-700/50 space-y-1">
          {confidence.caveats.map((c, i) => (
            <p key={i} className="text-xs text-neutral-400 flex gap-1.5">
              <span className="text-amber-400 mt-0.5 shrink-0">!</span>
              <span>{c}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
