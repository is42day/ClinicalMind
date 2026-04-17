"use client";

import { useState } from "react";
import type { DataSource } from "@/lib/agent-types";

const SOURCE_TYPE_META = {
  structured: {
    icon: "⊞",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/20",
    label: "Structured Data",
  },
  document: {
    icon: "⊡",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
    label: "Document",
  },
};

const DOC_SOURCE_COLORS: Record<string, string> = {
  Protocol: "text-blue-400",
  SOP: "text-emerald-400",
  "FDA Guidance": "text-red-400",
  "ICH-GCP": "text-amber-400",
  "DSMB Charter": "text-purple-400",
};

function StructuredSourceCard({ source }: { source: DataSource }) {
  const meta = SOURCE_TYPE_META.structured;
  return (
    <div className={`rounded-lg border ${meta.border} ${meta.bg} px-3 py-2.5`}>
      <div className="flex items-center gap-2 mb-1">
        <span className={`text-sm ${meta.color}`}>{meta.icon}</span>
        <span className={`text-xs font-semibold ${meta.color}`}>{meta.label}</span>
        <span className="text-xs font-mono text-neutral-300 ml-1">
          {source.table}
        </span>
      </div>
      {source.rowIds && source.rowIds.length > 0 && (
        <p className="text-xs text-neutral-400">
          Rows:{" "}
          <span className="font-mono text-neutral-300">
            {source.rowIds.slice(0, 6).join(", ")}
            {source.rowIds.length > 6 ? ` +${source.rowIds.length - 6} more` : ""}
          </span>
        </p>
      )}
      {source.fields && source.fields.length > 0 && (
        <p className="text-xs text-neutral-400 mt-0.5">
          Fields:{" "}
          <span className="font-mono text-neutral-300">
            {source.fields.slice(0, 5).join(", ")}
            {source.fields.length > 5 ? ` +${source.fields.length - 5} more` : ""}
          </span>
        </p>
      )}
    </div>
  );
}

function DocumentSourceCard({ source }: { source: DataSource }) {
  const [expanded, setExpanded] = useState(false);
  const meta = SOURCE_TYPE_META.document;
  const sourceColor = source.source
    ? (DOC_SOURCE_COLORS[source.source] ?? "text-neutral-300")
    : "text-neutral-300";

  return (
    <div className={`rounded-lg border ${meta.border} ${meta.bg} overflow-hidden`}>
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-start gap-2 px-3 py-2.5 text-left hover:bg-white/5 transition-colors"
      >
        <span className={`text-sm ${meta.color} shrink-0 mt-0.5`}>{meta.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-bold ${sourceColor}`}>
              {source.source}
            </span>
            <span className="text-xs font-mono text-neutral-500">{source.chunkId}</span>
          </div>
          <p className="text-xs text-neutral-300 mt-0.5 truncate">{source.title}</p>
          <p className="text-xs text-neutral-500">{source.section}</p>
        </div>
        <span
          className={`text-neutral-500 text-xs transition-transform duration-200 shrink-0 ${
            expanded ? "rotate-180" : ""
          }`}
        >
          ▾
        </span>
      </button>
      {expanded && source.excerpt && (
        <div className="px-3 pb-3 pt-1 border-t border-white/5">
          <p className="text-xs text-neutral-300 italic leading-relaxed">
            &ldquo;{source.excerpt}&rdquo;
          </p>
        </div>
      )}
    </div>
  );
}

export function SourcePanel({ sources }: { sources: DataSource[] }) {
  const structured = sources.filter((s) => s.type === "structured");
  const docs = sources.filter((s) => s.type === "document");

  if (sources.length === 0) return null;

  return (
    <div className="rounded-xl border border-neutral-700/50 bg-neutral-900/50 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
          Evidence Sources
        </h3>
        <span className="text-xs text-neutral-600">
          {structured.length} data · {docs.length} document{docs.length !== 1 ? "s" : ""}
        </span>
      </div>

      {structured.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-neutral-500 font-medium">Structured Data</p>
          {structured.map((s, i) => (
            <StructuredSourceCard key={i} source={s} />
          ))}
        </div>
      )}

      {docs.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-neutral-500 font-medium">
            Protocol / Regulatory Documents
          </p>
          {docs.map((s, i) => (
            <DocumentSourceCard key={i} source={s} />
          ))}
        </div>
      )}
    </div>
  );
}
