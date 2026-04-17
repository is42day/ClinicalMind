"use client";

import { useState, useRef, useEffect } from "react";
import type { QueryResponse } from "@/lib/agent-types";
import { QueryInput } from "./QueryInput";
import { AnswerCard } from "./AnswerCard";

interface HistoryEntry {
  id: string;
  question: string;
  response: QueryResponse;
}

function AgentPipelineDiagram() {
  const agents = [
    { name: "Router", icon: "⇢", color: "text-blue-400", border: "border-blue-500/30", bg: "bg-blue-500/10", desc: "Intent classification" },
    { name: "Data Agent", icon: "⊞", color: "text-cyan-400", border: "border-cyan-500/30", bg: "bg-cyan-500/10", desc: "Structured data query" },
    { name: "Doc Agent", icon: "⊡", color: "text-purple-400", border: "border-purple-500/30", bg: "bg-purple-500/10", desc: "Document retrieval" },
    { name: "Confidence", icon: "◎", color: "text-amber-400", border: "border-amber-500/30", bg: "bg-amber-500/10", desc: "Evidence assessment" },
    { name: "Synthesis", icon: "✦", color: "text-emerald-400", border: "border-emerald-500/30", bg: "bg-emerald-500/10", desc: "Answer generation" },
  ];
  return (
    <div className="flex items-stretch gap-1 overflow-x-auto pb-1">
      {agents.map((agent, i) => (
        <div key={i} className="flex items-center gap-1 flex-1 min-w-0">
          <div className={`flex-1 min-w-0 rounded-lg border ${agent.border} ${agent.bg} px-2.5 py-2 text-center`}>
            <div className={`text-lg ${agent.color}`}>{agent.icon}</div>
            <div className={`text-xs font-semibold ${agent.color} mt-0.5 truncate`}>{agent.name}</div>
            <div className="text-xs text-neutral-500 truncate hidden sm:block">{agent.desc}</div>
          </div>
          {i < agents.length - 1 && (
            <span className="text-neutral-600 text-sm shrink-0">→</span>
          )}
        </div>
      ))}
    </div>
  );
}

function LoadingState() {
  const steps = [
    { icon: "⇢", label: "Classifying intent…", color: "text-blue-400" },
    { icon: "⊞", label: "Querying trial data…", color: "text-cyan-400" },
    { icon: "⊡", label: "Searching documents…", color: "text-purple-400" },
    { icon: "◎", label: "Assessing confidence…", color: "text-amber-400" },
    { icon: "✦", label: "Synthesising answer…", color: "text-emerald-400" },
  ];
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((s) => (s + 1) % steps.length);
    }, 600);
    return () => clearInterval(interval);
  }, [steps.length]);

  return (
    <div className="rounded-xl border border-neutral-700/50 bg-neutral-800/60 p-5 space-y-3">
      <p className="text-xs text-neutral-500 font-medium uppercase tracking-wide">
        Running agent pipeline…
      </p>
      <div className="space-y-2">
        {steps.map((step, i) => (
          <div
            key={i}
            className={`flex items-center gap-2.5 transition-all duration-300 ${
              i === activeStep ? "opacity-100" : i < activeStep ? "opacity-40" : "opacity-20"
            }`}
          >
            <span className={`text-sm ${step.color}`}>
              {i === activeStep ? (
                <span className="inline-block animate-pulse">{step.icon}</span>
              ) : i < activeStep ? (
                "✓"
              ) : (
                step.icon
              )}
            </span>
            <span className={`text-sm ${i === activeStep ? "text-neutral-200" : "text-neutral-400"}`}>
              {step.label}
            </span>
            {i === activeStep && (
              <span className="w-3 h-3 border border-blue-400 border-t-transparent rounded-full animate-spin ml-auto" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AssistantShell() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (question: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error ?? `HTTP ${res.status}`);
      }

      const data = (await res.json()) as QueryResponse;
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random()}`,
        question,
        response: data,
      };
      setHistory((h) => [...h, entry]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, isLoading]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      {/* ── Header ───────────────────────────────────────────────────────────── */}
      <header className="border-b border-neutral-800/60 bg-neutral-950/95 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-blue-600/80 flex items-center justify-center text-sm font-bold text-white shrink-0">
              CM
            </div>
            <div>
              <h1 className="text-sm font-semibold text-neutral-100 leading-tight">
                ClinicalMind
              </h1>
              <p className="text-xs text-neutral-500 leading-tight">
                ONCO-301 · Multi-Agent Trial Intelligence
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs text-neutral-400 hidden sm:block">Read-only · Source-grounded</span>
            {process.env.NEXT_PUBLIC_LLM_ENABLED === "1" ? (
              <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2.5 py-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Kilo Gateway · {process.env.NEXT_PUBLIC_LLM_MODEL ?? "claude-sonnet-4.5"}
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs text-neutral-400 bg-neutral-700/30 border border-neutral-700/50 rounded-full px-2.5 py-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-500" />
                Deterministic mode
              </span>
            )}
          </div>
        </div>
      </header>

      {/* ── Main content ─────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6">

        {/* Hero / intro (shown only when no history) */}
        {history.length === 0 && !isLoading && (
          <div className="space-y-6">
            {/* Intro card */}
            <div className="rounded-2xl border border-neutral-700/40 bg-neutral-900/60 p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-neutral-100">
                  Trial Intelligence Assistant
                </h2>
                <p className="text-sm text-neutral-400 leading-relaxed">
                  Ask natural-language questions about{" "}
                  <span className="text-blue-400 font-medium">ONCO-301</span> — a Phase III
                  NSCLC trial. Every answer is grounded in structured trial data and protocol
                  documents, with transparent reasoning traces and confidence scores.
                </p>
              </div>

              {/* Agent pipeline */}
              <div className="space-y-2">
                <p className="text-xs text-neutral-500 font-medium uppercase tracking-wide">
                  5-Agent Pipeline
                </p>
                <AgentPipelineDiagram />
              </div>

              {/* Domain coverage */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { icon: "⊞", label: "9 active sites", sub: "across 8 countries" },
                  { icon: "⊞", label: "293 subjects enrolled", sub: "target: 320" },
                  { icon: "⊞", label: "15 adverse events", sub: "6 SAEs recorded" },
                  { icon: "⊡", label: "10 protocol deviations", sub: "4 open/pending" },
                  { icon: "⊡", label: "Protocol v3.1", sub: "+ SOP, FDA, ICH-GCP docs" },
                  { icon: "◎", label: "Evidence policy", sub: "every answer sourced" },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-neutral-700/40 bg-neutral-800/40 px-3 py-2.5"
                  >
                    <div className="text-base mb-0.5">{item.icon}</div>
                    <div className="text-xs font-semibold text-neutral-200">{item.label}</div>
                    <div className="text-xs text-neutral-500">{item.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Conversation history */}
        {history.map((entry) => (
          <div key={entry.id} className="space-y-3">
            {/* Question bubble */}
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-blue-600/20 border border-blue-500/20 px-4 py-2.5">
                <p className="text-sm text-blue-100">{entry.question}</p>
              </div>
            </div>
            {/* Answer */}
            <AnswerCard
              response={entry.response}
              onFollowUp={(q) => handleSubmit(q)}
            />
          </div>
        ))}

        {/* Loading state */}
        {isLoading && <LoadingState />}

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4">
            <p className="text-sm text-red-300">
              <span className="font-semibold">Error: </span>
              {error}
            </p>
          </div>
        )}

        <div ref={bottomRef} />
      </main>

      {/* ── Fixed query input at bottom ──────────────────────────────────────── */}
      <div className="sticky bottom-0 border-t border-neutral-800/60 bg-neutral-950/95 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
          <QueryInput onSubmit={handleSubmit} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
