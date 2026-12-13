import { Bookmark, ExternalLink, RotateCcw } from 'lucide-react';
import type { AITool, PricingTier } from '../types';

interface ToolsSectionProps {
  tools: AITool[];
  savedToolIds: string[];
  pricingFilter: 'All' | PricingTier;
  onPricingFilterChange: (value: 'All' | PricingTier) => void;
  onToggleSave: (toolId: string) => void;
  onResetFilters: () => void;
  isSavedView?: boolean;
}

const PRICING_STYLES: Record<PricingTier, string> = {
  Free: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  Freemium: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  Paid: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
};

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function ToolsSection({
  tools,
  savedToolIds,
  pricingFilter,
  onPricingFilterChange,
  onToggleSave,
  onResetFilters,
  isSavedView = false,
}: ToolsSectionProps) {
  return (
    <section id="ai-tools-section" className="scroll-mt-20">
      {/* Section Header */}
      <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {isSavedView ? 'Saved AI Tools' : 'Trending AI Tools'}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            <span className="font-mono tabular-nums text-slate-300">{tools.length}</span>{' '}
            {tools.length === 1 ? 'tool' : 'tools'} curated for productivity, design, and engineering.
          </p>
        </div>

        {/* Pricing Filter Dropdown */}
        <div className="flex items-center gap-2.5 shrink-0">
          <label htmlFor="pricing-filter" className="text-xs font-medium text-slate-400 whitespace-nowrap">
            Pricing
          </label>
          <select
            id="pricing-filter"
            value={pricingFilter}
            onChange={(e) => onPricingFilterChange(e.target.value as 'All' | PricingTier)}
            className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 min-h-[40px]"
          >
            <option value="All">All Pricing</option>
            <option value="Free">Free</option>
            <option value="Freemium">Freemium</option>
            <option value="Paid">Paid</option>
          </select>
        </div>
      </div>

      {/* Tools Grid */}
      {tools.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900/50 px-6 py-12 text-center">
          <p className="text-base font-medium text-slate-200">
            {isSavedView
              ? 'No bookmarked tools match your current filters.'
              : 'No AI tools match your current search or pricing filter.'}
          </p>
          <p className="mt-1 text-sm text-slate-400">
            {isSavedView
              ? 'Click the bookmark icon on any tool card to save it for quick access.'
              : 'Try broadening your search terms or resetting your active filters.'}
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
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => {
            const isSaved = savedToolIds.includes(tool.id);

            return (
              <article
                key={tool.id}
                className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-700 hover:bg-slate-900"
              >
                <div>
                  {/* Metadata + Save Action */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-400 min-w-0">
                      <span className="truncate font-medium text-slate-300">{tool.category}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-medium whitespace-nowrap shrink-0 ${PRICING_STYLES[tool.pricing]}`}
                      >
                        {tool.pricing}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSave(tool.id)}
                      aria-label={isSaved ? `Remove ${tool.name} from saved` : `Save ${tool.name}`}
                      aria-pressed={isSaved}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        isSaved
                          ? 'border-blue-500/40 bg-blue-500/15 text-blue-400'
                          : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Tool Title */}
                  <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-white">
                    {tool.name}
                  </h3>

                  {/* 2-line Description */}
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">
                    {tool.description}
                  </p>
                </div>

                {/* Card Footer */}
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
                  <span className="truncate font-mono text-xs text-slate-400">
                    {getHostname(tool.url)}
                  </span>
                  <a
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-blue-500/50 hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <span>Visit Tool</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
