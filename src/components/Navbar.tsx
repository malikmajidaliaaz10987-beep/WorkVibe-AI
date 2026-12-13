import { useState } from 'react';
import { LogIn, LogOut, Menu, Plus, Sparkles, X } from 'lucide-react';
import type { ActiveView } from '../types';

interface NavbarProps {
  activeView: ActiveView;
  userEmail: string | null;
  isAdmin: boolean;
  onNavigate: (view: ActiveView, sectionId?: string) => void;
  onOpenPostGig: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export function Navbar({
  activeView,
  userEmail,
  isAdmin,
  onNavigate,
  onOpenPostGig,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (view: ActiveView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view, sectionId);
  };

  const navLinkClass = (isActive: boolean, isSubtle = false) =>
    `relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm ${
      isActive
        ? 'text-white after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-gradient-to-r after:from-blue-400 after:to-purple-500'
        : isSubtle
          ? 'text-slate-400 hover:text-slate-200'
          : 'text-slate-300 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('directory')}
          className="flex items-center gap-2 text-lg font-bold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
        >
          <Sparkles className="h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
          <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
            WorkVibe AI
          </span>
        </button>

        {/* Zone 2: Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('tools', 'ai-tools-section')}
            className={navLinkClass(activeView === 'tools')}
          >
            AI Tools
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('gigs', 'freelance-gigs-section')}
            className={navLinkClass(activeView === 'gigs')}
          >
            Freelance Gigs
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('prompts', 'ai-prompts-section')}
            className={navLinkClass(activeView === 'prompts')}
          >
            AI Prompt Library
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleLinkClick('admin')}
              className={navLinkClass(activeView === 'admin', true)}
            >
              Admin Panel
            </button>
          )}
        </nav>

        {/* Zone 3: Auth + Primary Action + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          {userEmail ? (
            <div className="hidden sm:flex items-center gap-2.5">
              <span
                title={userEmail}
                className="max-w-[160px] truncate text-xs font-medium text-slate-300"
              >
                {userEmail}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-slate-700 hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Login / Sign Up</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenPostGig}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-150 hover:from-blue-500 hover:to-purple-500 hover:shadow-blue-500/30 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Post a Gig</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-white min-h-[40px] min-w-[40px]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-slate-950/95 px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleLinkClick('directory')}
            className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-slate-900"
          >
            All Listings
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('tools', 'ai-tools-section')}
            className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-slate-900"
          >
            AI Tools
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('gigs', 'freelance-gigs-section')}
            className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-slate-900"
          >
            Freelance Gigs
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('prompts', 'ai-prompts-section')}
            className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-slate-900"
          >
            AI Prompt Library
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleLinkClick('admin')}
              className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-400 hover:bg-slate-900 hover:text-slate-200"
            >
              Admin Panel
            </button>
          )}

          <div className="pt-2 border-t border-slate-800 space-y-2">
            {userEmail ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
                <span className="truncate text-xs text-slate-300">{userEmail}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-200 hover:text-white shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Login / Sign Up</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPostGig();
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Post a Gig</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
