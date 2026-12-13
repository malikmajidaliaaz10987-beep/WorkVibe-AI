import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { CATEGORY_FILTERS } from '../data/seedData';
import type { ActiveView, CategoryFilter } from '../types';

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
  activeView: ActiveView;
  onViewChange: (view: ActiveView) => void;
  totalToolsCount: number;
  totalGigsCount: number;
  totalPromptsCount: number;
  savedCount: number;
}

export function HeroSection({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  activeView,
  onViewChange,
  totalToolsCount,
  totalGigsCount,
  totalPromptsCount,
  savedCount,
}: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section className="relative overflow-hidden border-b border-slate-800/80 bg-slate-950">
      {/* Background atmospheric image with measured contrast scrim */}
      <div className="absolute inset-0 pointer-events-none select-none">
        {!imageError ? (
          <img
            src="/src/assets/images/workvibe_hero_backdrop_1797154116505.jpg"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover opacity-30"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.18),_transparent_60%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/90 to-slate-950" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,_rgba(59,130,246,0.14),_transparent_45%),radial-gradient(circle_at_70%_25%,_rgba(147,51,234,0.14),_transparent_45%)]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-5xl sm:leading-[1.12]">
            Discover Top AI Tools &amp;{' '}
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              High-Paying Freelance Gigs
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Supercharge your workflow with curated AI tools, tested prompts, or land your next freelance project.
          </p>

          {/* Live Instant Search Bar */}
          <div className="mt-8">
            <label htmlFor="global-search" className="sr-only">
              Search AI tools, prompts, and freelance gigs
            </label>
            <div className="group relative flex items-center rounded-xl border border-slate-800 bg-slate-900/90 shadow-2xl shadow-blue-950/20 transition-colors focus-within:border-blue-500/70 focus-within:ring-2 focus-within:ring-blue-500/20">
              <Search
                className="ml-4 h-5 w-5 text-slate-400 group-focus-within:text-blue-400 transition-colors shrink-0"
                aria-hidden="true"
              />
              <input
                id="global-search"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search AI tools, prompts, or freelance gigs..."
                className="w-full bg-transparent px-3.5 py-3.5 text-sm text-white placeholder:text-slate-400 focus:outline-none sm:text-base"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="mr-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Quick Filter Pills */}
          <div
            role="group"
            aria-label="Filter by category"
            className="mt-5 flex flex-wrap items-center justify-center gap-2"
          >
            {CATEGORY_FILTERS.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onCategoryChange(category)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isSelected
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md shadow-blue-600/20'
                      : 'border border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Workspace View Toggle */}
          <div className="mt-7 flex justify-center">
            <div
              role="tablist"
              aria-label="Directory view switcher"
              className="inline-flex flex-wrap items-center justify-center gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'directory'}
                onClick={() => onViewChange('directory')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeView === 'directory'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All ({totalToolsCount + totalGigsCount + totalPromptsCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'tools'}
                onClick={() => onViewChange('tools')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeView === 'tools'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                AI Tools ({totalToolsCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'gigs'}
                onClick={() => onViewChange('gigs')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeView === 'gigs'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Freelance Gigs ({totalGigsCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'prompts'}
                onClick={() => onViewChange('prompts')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeView === 'prompts'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                AI Prompt Library ({totalPromptsCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'saved'}
                onClick={() => onViewChange('saved')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeView === 'saved'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Saved ({savedCount})
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
