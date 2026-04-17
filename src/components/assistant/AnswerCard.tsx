"use client";

import type { QueryResponse } from "@/lib/agent-types";
import { ConfidenceMeter } from "./ConfidenceMeter";
import { ReasoningTrace } from "./ReasoningTrace";
import { SourcePanel } from "./SourcePanel";
import { Badge } from "@/components/ui/Badge";

const INTENT_LABELS: Record<string, { label: string; variant: "default" | "success" | "warning" | "danger" | "info" | "neutral" | "purple" }> = {
  enrollment: { label: "Enrollment", variant: "info" },
  "site-performance": { label: "Site Performance", variant: "default" },
  "adverse-events": { label: "Adverse Events", variant: "danger" },
  "protocol-deviations": { label: "Protocol Deviations", variant: "warning" },
  "regulatory-compliance": { label: "Regulatory", variant: "purple" },
  "safety-monitoring": { label: "Safety Monitoring", variant: "danger" },
  general: { label: "General", variant: "neutral" },
};

// Very light markdown-to-JSX: bold, blockquote, bullets
function RenderAnswer({ text }: { text: string }) {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === "") {
      elements.push(<div key={i} className="h-2" />);
    } else if (line.startsWith("> ")) {
      // Blockquote
      const content = line.slice(2);
      elements.push(
        <blockquote
          key={i}
          className="border-l-2 border-purple-500/50 pl-3 my-1 text-xs text-neutral-300 italic leading-relaxed"
        >
          <InlineMarkdown text={content} />
        </blockquote>
      );
    } else if (line.startsWith("- ") || line.startsWith("  ")) {
      // List item
      const text2 = line.startsWith("- ") ? line.slice(2) : line;
      elements.push(
        <li key={i} className="flex gap-2 text-sm text-neutral-200">
          {line.startsWith("- ") && (
            <span className="text-neutral-600 mt-1 shrink-0">•</span>
          )}
          <span>
            <InlineMarkdown text={text2} />
          </span>
        </li>
      );
    } else if (line.startsWith("**") && line.endsWith("**")) {
      // Heading-like bold line
      const content = line.slice(2, -2);
      elements.push(
        <h4 key={i} className="text-sm font-semibold text-neutral-100 mt-2">
          {content}
        </h4>
      );
    } else {
      elements.push(
        <p key={i} className="text-sm text-neutral-200 leading-relaxed">
          <InlineMarkdown text={line} />
        </p>
      );
    }
    i++;
  }

  return <div className="space-y-0.5">{elements}</div>;
}

function InlineMarkdown({ text }: { text: string }) {
  // Bold: **text**
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-neutral-100">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

export function AnswerCard({
  response,
  onFollowUp,
}: {
  response: QueryResponse;
  onFollowUp: (q: string) => void;
}) {
  const intentMeta = INTENT_LABELS[response.intent] ?? {
    label: response.intent,
    variant: "neutral" as const,
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant={intentMeta.variant}>{intentMeta.label}</Badge>
          <Badge variant="neutral" className="font-mono">
            {new Date(response.generatedAt).toLocaleTimeString()}
          </Badge>
          {response.usedLLM ? (
            <Badge variant="success">
              ✦ {response.model ?? "LLM"}
            </Badge>
          ) : (
            <Badge variant="neutral">
              ⊞ deterministic
            </Badge>
          )}
        </div>
      </div>

      {/* Main answer */}
      <div className="rounded-xl border border-neutral-700/50 bg-neutral-800/60 p-4">
        <RenderAnswer text={response.answer} />
      </div>

      {/* Confidence meter */}
      <ConfidenceMeter confidence={response.confidence} />

      {/* Sources */}
      <SourcePanel sources={response.sources} />

      {/* Reasoning trace */}
      <ReasoningTrace steps={response.reasoning} />

      {/* Follow-up suggestions */}
      {response.suggestedFollowUps.length > 0 && (
        <div className="rounded-xl border border-neutral-700/50 bg-neutral-900/50 p-4 space-y-2">
          <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Suggested Follow-ups
          </h3>
          <div className="flex flex-wrap gap-2">
            {response.suggestedFollowUps.map((q, i) => (
              <button
                key={i}
                onClick={() => onFollowUp(q)}
                className="text-xs text-blue-300 bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-1.5 hover:bg-blue-500/20 hover:text-blue-200 transition-colors text-left"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
