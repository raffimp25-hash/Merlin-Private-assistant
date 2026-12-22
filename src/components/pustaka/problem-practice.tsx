"use client";

import * as React from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { InlineMath, Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";

export function ProblemPractice({
  question,
  options,
  answer,
  explanation,
}: {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}) {
  const [selected, setSelected] = React.useState<number | null>(null);
  const revealed = selected !== null;
  const correct = selected === answer;

  return (
    <div>
      <div className="border border-hairline bg-surface shadow-card-sm rounded-xl p-4 sm:p-5">
        <p className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-fg-muted">Soal</p>
        <Markdown content={question} />
      </div>

      <div
        className="mt-4 grid gap-2"
        role="radiogroup"
        aria-label="Pilihan jawaban"
      >
        {options.map((opt, idx) => {
          const letter = String.fromCharCode(65 + idx);
          const isAnswer = idx === answer;
          const isSelected = selected === idx;
          const stateClass = !revealed
            ? "border-border-control bg-surface hover:border-hairline-strong hover:bg-surface-raised"
            : isAnswer
              ? "border-ok-fg/50 bg-ok-bg"
              : isSelected
                ? "border-danger-border bg-danger-bg"
                : "border-hairline bg-surface opacity-70";
          return (
            <button
              key={idx}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`Pilihan ${letter}`}
              disabled={revealed}
              onClick={() => setSelected(idx)}
              className={cn(
                "flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-[15px] text-fg-primary outline-none transition-colors duration-120 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-default motion-reduce:transition-none",
                stateClass,
              )}
            >
              <span
                className={cn(
                  "mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border text-[13px] font-semibold",
                  revealed && isAnswer
                    ? "border-ok-fg bg-ok-fg text-surface"
                    : revealed && isSelected
                      ? "border-danger-fg bg-danger-fg text-surface"
                      : "border-border-control bg-surface text-fg-muted",
                )}
                aria-hidden
              >
                {revealed && isAnswer ? (
                  <Check className="size-4" />
                ) : revealed && isSelected ? (
                  <X className="size-4" />
                ) : (
                  letter
                )}
              </span>
              <span className="min-w-0 flex-1 leading-relaxed [&_.prose]:text-[15px] [&_.prose]:leading-relaxed [&_.katex-display]:my-1">
                <InlineMath>{opt}</InlineMath>
              </span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {revealed && (
          <div
            className={cn(
              "mt-4 rounded-xl border p-4 sm:p-5",
              correct ? "border-ok-fg/30 bg-ok-bg/60" : "border-notice-fg/25 bg-notice-bg/70",
            )}
          >
            <p className={cn("flex items-center gap-2 text-sm font-semibold", correct ? "text-ok-fg" : "text-notice-fg")}>
              {correct ? <Check className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}
              {correct
                ? "Jawaban benar."
                : `Belum tepat. Jawaban yang benar: ${String.fromCharCode(65 + answer)}.`}
            </p>
            {explanation.trim() && (
              <div className="mt-2">
                <p className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-fg-muted">Pembahasan</p>
                <Markdown content={explanation} />
              </div>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3 bg-surface"
              onClick={() => setSelected(null)}
            >
              <RotateCcw aria-hidden />
              Coba lagi
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
