"use client";

import { useState, useRef, type KeyboardEvent } from "react";

const SAMPLE_QUESTIONS = [
  "What is the current enrollment status of ONCO-301?",
  "Which sites have the highest number of protocol deviations?",
  "Are there any serious adverse events related to pneumonitis in the XB-447 arm?",
  "What does the protocol say about SAE reporting timelines?",
  "Which site is on hold and why?",
  "What is the screen failure rate across all sites?",
  "Are we on track to hit the enrollment target?",
  "What are the DSMB stopping rules for ILD?",
  "Show me all open or pending-CAPA protocol deviations.",
  "What prohibited medications were involved in reported deviations?",
];

export function QueryInput({
  onSubmit,
  isLoading,
}: {
  onSubmit: (question: string) => void;
  isLoading: boolean;
}) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = () => {
    const q = value.trim();
    if (!q || isLoading) return;
    onSubmit(q);
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    }
  };

  return (
    <div className="space-y-3">
      {/* Input box */}
      <div className="relative rounded-xl border border-neutral-600/60 bg-neutral-800/80 focus-within:border-blue-500/60 transition-colors">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          disabled={isLoading}
          placeholder="Ask anything about ONCO-301… e.g. 'What is the current enrollment status?'"
          rows={2}
          className="w-full bg-transparent px-4 pt-3 pb-10 text-sm text-neutral-100 placeholder-neutral-500 resize-none focus:outline-none disabled:opacity-50"
        />
        <div className="absolute bottom-2.5 right-3 flex items-center gap-2">
          <span className="text-xs text-neutral-600">Enter to send · Shift+Enter for newline</span>
          <button
            onClick={handleSubmit}
            disabled={!value.trim() || isLoading}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-700 disabled:text-neutral-500 text-white transition-colors"
          >
            {isLoading ? (
              <>
                <span className="w-3 h-3 border border-neutral-400 border-t-transparent rounded-full animate-spin" />
                Running…
              </>
            ) : (
              <>Send ↵</>
            )}
          </button>
        </div>
      </div>

      {/* Sample question chips */}
      <div className="space-y-1.5">
        <p className="text-xs text-neutral-600">Try one of the top-10 questions:</p>
        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_QUESTIONS.map((q, i) => (
            <button
              key={i}
              onClick={() => {
                setValue(q);
                textareaRef.current?.focus();
              }}
              disabled={isLoading}
              className="text-xs text-neutral-400 bg-neutral-800/60 border border-neutral-700/50 rounded-lg px-2.5 py-1 hover:border-blue-500/40 hover:text-blue-300 transition-colors disabled:opacity-40 text-left"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
