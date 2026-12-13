import { Sparkles } from 'lucide-react';
import type { ActiveView } from '../types';

interface FooterProps {
  isAdmin: boolean;
  onNavigate: (view: ActiveView, sectionId?: string) => void;
  onOpenPostGig: () => void;
}

export function Footer({ isAdmin, onNavigate, onOpenPostGig }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-slate-800/80 bg-slate-950">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <div className="flex items-center gap-2 text-base font-bold tracking-tight">
            <Sparkles className="h-4 w-4 text-blue-400" aria-hidden="true" />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              WorkVibe AI
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            Curated AI software directory, prompt library, and direct freelance marketplace.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate('tools', 'ai-tools-section')}
            className="hover:text-white transition-colors"
          >
            AI Tools
          </button>
          <button
            type="button"
            onClick={() => onNavigate('gigs', 'freelance-gigs-section')}
            className="hover:text-white transition-colors"
          >
            Freelance Gigs
          </button>
          <button
            type="button"
            onClick={() => onNavigate('prompts', 'ai-prompts-section')}
            className="hover:text-white transition-colors"
          >
            AI Prompt Library
          </button>
          <button
            type="button"
            onClick={onOpenPostGig}
            className="hover:text-white transition-colors"
          >
            Post a Gig
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="hover:text-white transition-colors"
            >
              Admin Panel
            </button>
          )}
        </nav>

        <p className="text-xs text-slate-500">
          &copy; {new Date().getFullYear()} WorkVibe AI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
