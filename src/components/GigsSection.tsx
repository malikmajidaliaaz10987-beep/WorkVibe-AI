import { ArrowUpRight, Plus, RotateCcw } from 'lucide-react';
import type { FreelanceGig } from '../types';

interface GigsSectionProps {
  gigs: FreelanceGig[];
  onApply: (gig: FreelanceGig) => void;
  onOpenPostGig: () => void;
  onResetFilters: () => void;
}

const pkrFormatter = new Intl.NumberFormat('en-PK');
const usdFormatter = new Intl.NumberFormat('en-US');

export function GigsSection({
  gigs,
  onApply,
  onOpenPostGig,
  onResetFilters,
}: GigsSectionProps) {
  return (
    <section id="freelance-gigs-section" className="scroll-mt-20">
      {/* Section Header */}
      <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Freelance Gigs Marketplace
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            <span className="font-mono tabular-nums text-slate-300">{gigs.length}</span>{' '}
            {gigs.length === 1 ? 'active project' : 'active projects'} accepting proposals directly from clients.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPostGig}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Post a Project</span>
        </button>
      </div>

      {/* Gigs Grid */}
      {gigs.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900/50 px-6 py-12 text-center">
          <p className="text-base font-medium text-slate-200">
            No freelance gigs match your current search or category filter.
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Reset your filters to browse all open projects or post a new gig.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700 transition-colors"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
            <button
              type="button"
              onClick={onOpenPostGig}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-sm font-semibold text-white hover:from-blue-500 hover:to-purple-500 transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Post a Gig</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {gigs.map((gig) => (
            <article
              key={gig.id}
              className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-700 hover:bg-slate-900"
            >
              <div>
                {/* Clean Metadata Line + Budget */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-medium text-slate-300">{gig.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{gig.clientName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{gig.timeline}</span>
                  </div>

                  <span className="rounded border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-emerald-300 whitespace-nowrap shrink-0">
                    {pkrFormatter.format(gig.budgetPkr)} PKR / ${usdFormatter.format(gig.budgetUsd)}
                  </span>
                </div>

                {/* Gig Title */}
                <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-white">
                  {gig.title}
                </h3>

                {/* Gig Description */}
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {gig.description}
                </p>
              </div>

              {/* Card Footer */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
                <span className="truncate text-xs text-slate-400">
                  Contact: <span className="text-slate-300">{gig.contact}</span>
                </span>

                <button
                  type="button"
                  onClick={() => onApply(gig)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-600/15 transition-all duration-150 hover:from-blue-500 hover:to-purple-500 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <span>Apply Now</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
