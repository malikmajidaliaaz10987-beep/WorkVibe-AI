import { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import type { AIPrompt } from '../types';

interface PromptsSectionProps {
  prompts: AIPrompt[];
  onResetFilters: () => void;
}

export function PromptsSection({ prompts, onResetFilters }: PromptsSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyPrompt = async (prompt: AIPrompt) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(prompt.promptText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = prompt.promptText;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedId(prompt.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === prompt.id ? null : current));
      }, 2000);
    } catch {
      // Clipboard write denied by browser permissions
    }
  };

  return (
    <section id="ai-prompts-section" className="scroll-mt-20">
      {/* Section Header */}
      <div className="flex flex-col gap-3 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            AI Prompt Library
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            <span className="font-mono tabular-nums text-slate-300">{prompts.length}</span>{' '}
            {prompts.length === 1 ? 'prompt' : 'prompts'} tested for coding, design, and client delivery.
          </p>
        </div>
      </div>

      {/* Prompts Grid */}
      {prompts.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900/50 px-6 py-12 text-center">
          <p className="text-base font-medium text-slate-200">
            No prompts match your current search or category filter.
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Reset your filters to explore all curated AI prompts.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700 transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {prompts.map((prompt) => {
            const isCopied = copiedId === prompt.id;

            return (
              <article
                key={prompt.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-700 hover:bg-slate-900"
              >
                <div>
                  {/* Category + Model Metadata */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300 whitespace-nowrap shrink-0">
                      {prompt.category}
                    </span>

                    {prompt.modelHint && (
                      <span className="font-mono text-xs text-slate-400">
                        {prompt.modelHint}
                      </span>
                    )}
                  </div>

                  {/* Prompt Title */}
                  <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-white">
                    {prompt.title}
                  </h3>

                  {/* Styled Code/Quote Box */}
                  <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/90 p-4">
                    <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-slate-200 sm:text-[13px]">
                      {prompt.promptText}
                    </pre>
                  </div>
                </div>

                {/* Copy Action Row */}
                <div className="mt-4 flex items-center justify-end border-t border-slate-800/80 pt-4">
                  <button
                    type="button"
                    onClick={() => handleCopyPrompt(prompt)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isCopied
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border-slate-700 bg-slate-800 text-slate-100 hover:border-blue-500/50 hover:text-white'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Prompt</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
