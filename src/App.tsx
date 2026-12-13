import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { AdminPanel } from './components/AdminPanel';
import { ApplyModal } from './components/ApplyModal';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { GigsSection } from './components/GigsSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PostGigModal } from './components/PostGigModal';
import { PromptsSection } from './components/PromptsSection';
import { ToolsSection } from './components/ToolsSection';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient';
import { workvibeService } from './services/workvibeService';
import type {
  ActiveView,
  AIPrompt,
  AITool,
  CategoryFilter,
  FreelanceGig,
  GigApplication,
  NewAIPromptInput,
  NewAIToolInput,
  NewGigInput,
  PricingTier,
} from './types';

// Replace with your real Supabase account email to unlock Admin Panel visibility
const ADMIN_EMAIL = 'apna-email@gmail.com';

export default function App() {
  // Primary directory state loaded from Supabase (`ai_tools`, `freelance_gigs`, `ai_prompts`, `proposals`)
  const [tools, setTools] = useState<AITool[]>([]);
  const [gigs, setGigs] = useState<FreelanceGig[]>([]);
  const [prompts, setPrompts] = useState<AIPrompt[]>([]);
  const [applications, setApplications] = useState<GigApplication[]>([]);
  const [savedToolIds, setSavedToolIds] = useState<string[]>(() =>
    workvibeService.getSavedToolIds()
  );
  const [loadingData, setLoadingData] = useState(true);

  // Supabase Auth session & Admin lock state (token held strictly in memory)
  const [user, setUser] = useState<User | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authContextMessage, setAuthContextMessage] = useState<string | null>(null);
  const [pendingPostGigAfterAuth, setPendingPostGigAfterAuth] = useState(false);

  const isAdmin = Boolean(
    user?.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  // Filtering & navigation state
  const [activeView, setActiveView] = useState<ActiveView>('directory');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [pricingFilter, setPricingFilter] = useState<'All' | PricingTier>('All');

  // Modals & toast notification state
  const [applyingGig, setApplyingGig] = useState<FreelanceGig | null>(null);
  const [postGigOpen, setPostGigOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 3500);
  };

  // Load initial data from Supabase (or local fallback if env vars not set)
  useEffect(() => {
    let active = true;

    async function loadDirectory() {
      setLoadingData(true);
      try {
        const result = await workvibeService.fetchAllData();
        if (!active) return;
        setTools(result.tools);
        setGigs(result.gigs);
        setPrompts(result.prompts);
        setApplications(result.proposals);
      } finally {
        if (active) setLoadingData(false);
      }
    }

    loadDirectory();
    return () => {
      active = false;
    };
  }, []);

  // Subscribe to Supabase Auth session
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Real-time filtered AI Tools
  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tools.filter((tool) => {
      if (activeView === 'saved' && !savedToolIds.includes(tool.id)) {
        return false;
      }
      if (selectedCategory !== 'All' && tool.category !== selectedCategory) {
        return false;
      }
      if (pricingFilter !== 'All' && tool.pricing !== pricingFilter) {
        return false;
      }
      if (!query) return true;
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.category.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.pricing.toLowerCase().includes(query)
      );
    });
  }, [tools, savedToolIds, activeView, selectedCategory, pricingFilter, searchQuery]);

  // Real-time filtered Freelance Gigs
  const filteredGigs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return gigs.filter((gig) => {
      if (selectedCategory !== 'All' && gig.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      return (
        gig.title.toLowerCase().includes(query) ||
        gig.category.toLowerCase().includes(query) ||
        gig.description.toLowerCase().includes(query) ||
        gig.clientName.toLowerCase().includes(query)
      );
    });
  }, [gigs, selectedCategory, searchQuery]);

  // Real-time filtered AI Prompts
  const filteredPrompts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return prompts.filter((prompt) => {
      if (selectedCategory !== 'All' && prompt.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      return (
        prompt.title.toLowerCase().includes(query) ||
        prompt.category.toLowerCase().includes(query) ||
        prompt.promptText.toLowerCase().includes(query) ||
        (prompt.modelHint?.toLowerCase().includes(query) ?? false)
      );
    });
  }, [prompts, selectedCategory, searchQuery]);

  const handleNavigate = (view: ActiveView, sectionId?: string) => {
    if (view === 'admin' && !isAdmin) {
      return;
    }
    setActiveView(view);
    if (sectionId) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Redirect back if admin view is active when not signed in as ADMIN_EMAIL
  useEffect(() => {
    if (activeView === 'admin' && !isAdmin) {
      setActiveView('directory');
      setAdminToken(null);
    }
  }, [activeView, isAdmin]);

  // Require login before posting a new Freelance Gig
  const handleRequestPostGig = () => {
    if (!user) {
      setPendingPostGigAfterAuth(true);
      setAuthContextMessage('Please sign in or create an account before posting a freelance gig.');
      setAuthModalOpen(true);
      return;
    }
    setPostGigOpen(true);
  };

  const handleOpenAuth = () => {
    setPendingPostGigAfterAuth(false);
    setAuthContextMessage(null);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (email: string) => {
    showToast(`Signed in as ${email}.`);
    if (pendingPostGigAfterAuth) {
      setPendingPostGigAfterAuth(false);
      setPostGigOpen(true);
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setAdminToken(null);
    if (activeView === 'admin') {
      setActiveView('directory');
    }
    showToast('Signed out.');
  };

  const handleLockAdmin = () => {
    setAdminToken(null);
    showToast('Admin Panel locked.');
  };

  const handleToggleSave = (toolId: string) => {
    const updated = workvibeService.toggleSavedTool(toolId);
    setSavedToolIds(updated);
    const isNowSaved = updated.includes(toolId);
    showToast(isNowSaved ? 'Tool saved to your bookmarks.' : 'Tool removed from bookmarks.');
  };

  const handleCreateGig = async (input: NewGigInput) => {
    const created = await workvibeService.addGig(input, user?.id ?? null);
    setGigs((prev) => [created, ...prev]);
    if (activeView === 'tools' || activeView === 'prompts' || activeView === 'saved') {
      setActiveView('directory');
    }
    showToast(`Published "${created.title}" to Freelance Gigs.`);
  };

  const handleSubmitApplication = async (
    payload: Omit<GigApplication, 'id' | 'submittedAt'>
  ) => {
    const entry = await workvibeService.submitApplication(payload);
    setApplications((prev) => [entry, ...prev]);
    showToast(`Proposal saved for "${payload.gigTitle}".`);
  };

  const handleAddTool = async (input: NewAIToolInput) => {
    const created = await workvibeService.addTool(input);
    setTools((prev) => [created, ...prev]);
    showToast(`Added "${created.name}" to the AI Tools directory.`);
  };

  const handleDeleteTool = async (toolId: string) => {
    const target = tools.find((t) => t.id === toolId);
    await workvibeService.deleteTool(toolId);
    setTools((prev) => prev.filter((t) => t.id !== toolId));
    if (target) {
      showToast(`Removed "${target.name}" from AI Tools.`);
    }
  };

  const handleDeleteGig = async (gigId: string) => {
    const target = gigs.find((g) => g.id === gigId);
    await workvibeService.deleteGig(gigId);
    setGigs((prev) => prev.filter((g) => g.id !== gigId));
    if (target) {
      showToast(`Removed "${target.title}" from Freelance Gigs.`);
    }
  };

  const handleAddPrompt = async (input: NewAIPromptInput) => {
    const created = await workvibeService.addPrompt(input);
    setPrompts((prev) => [created, ...prev]);
    showToast(`Added "${created.title}" to the AI Prompt Library.`);
  };

  const handleDeletePrompt = async (promptId: string) => {
    const target = prompts.find((p) => p.id === promptId);
    await workvibeService.deletePrompt(promptId);
    setPrompts((prev) => prev.filter((p) => p.id !== promptId));
    if (target) {
      showToast(`Removed "${target.title}" from AI Prompt Library.`);
    }
  };

  const handleResetDemoData = () => {
    const reset = workvibeService.resetLocalDemoData();
    setTools(reset.tools);
    setGigs(reset.gigs);
    setPrompts(reset.prompts);
    showToast('Default tools, gigs, and prompts restored.');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setPricingFilter('All');
  };

  const showToolsSection =
    activeView === 'directory' || activeView === 'tools' || activeView === 'saved';
  const showGigsSection = activeView === 'directory' || activeView === 'gigs';
  const showPromptsSection = activeView === 'directory' || activeView === 'prompts';

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <Navbar
        activeView={activeView}
        userEmail={user?.email ?? null}
        isAdmin={isAdmin}
        onNavigate={handleNavigate}
        onOpenPostGig={handleRequestPostGig}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {activeView === 'admin' && isAdmin ? (
          <AdminPanel
            adminToken={adminToken}
            onUnlockSuccess={(token) => {
              setAdminToken(token);
              showToast('Admin Panel unlocked.');
            }}
            onLockAdmin={handleLockAdmin}
            tools={tools}
            gigs={gigs}
            prompts={prompts}
            applications={applications}
            onAddTool={handleAddTool}
            onDeleteTool={handleDeleteTool}
            onDeleteGig={handleDeleteGig}
            onAddPrompt={handleAddPrompt}
            onDeletePrompt={handleDeletePrompt}
            onResetDemoData={handleResetDemoData}
            onBackToDirectory={() => handleNavigate('directory')}
          />
        ) : (
          <>
            <HeroSection
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              activeView={activeView}
              onViewChange={setActiveView}
              totalToolsCount={tools.length}
              totalGigsCount={gigs.length}
              totalPromptsCount={prompts.length}
              savedCount={savedToolIds.length}
            />

            <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 sm:py-14">
              {loadingData ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {[0, 1, 2].map((slot) => (
                    <div
                      key={slot}
                      className="h-48 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60 p-5"
                    />
                  ))}
                </div>
              ) : (
                <>
                  {showToolsSection && (
                    <ToolsSection
                      tools={filteredTools}
                      savedToolIds={savedToolIds}
                      pricingFilter={pricingFilter}
                      onPricingFilterChange={setPricingFilter}
                      onToggleSave={handleToggleSave}
                      onResetFilters={handleResetFilters}
                      isSavedView={activeView === 'saved'}
                    />
                  )}

                  {showGigsSection && (
                    <GigsSection
                      gigs={filteredGigs}
                      onApply={setApplyingGig}
                      onOpenPostGig={handleRequestPostGig}
                      onResetFilters={handleResetFilters}
                    />
                  )}

                  {showPromptsSection && (
                    <PromptsSection
                      prompts={filteredPrompts}
                      onResetFilters={handleResetFilters}
                    />
                  )}
                </>
              )}
            </div>
          </>
        )}
      </main>

      <Footer
        isAdmin={isAdmin}
        onNavigate={handleNavigate}
        onOpenPostGig={handleRequestPostGig}
      />

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        contextMessage={authContextMessage}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingPostGigAfterAuth(false);
          setAuthContextMessage(null);
        }}
        onAuthSuccess={handleAuthSuccess}
      />

      <ApplyModal
        gig={applyingGig}
        userEmail={user?.email ?? null}
        userId={user?.id ?? null}
        onClose={() => setApplyingGig(null)}
        onSubmitApplication={handleSubmitApplication}
      />

      <PostGigModal
        isOpen={postGigOpen}
        userEmail={user?.email ?? null}
        onClose={() => setPostGigOpen(false)}
        onCreateGig={handleCreateGig}
      />

      {/* Live Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-2xl"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
