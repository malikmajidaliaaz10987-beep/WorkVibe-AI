import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import type {
  AIPrompt,
  AITool,
  CategoryFilter,
  FreelanceGig,
  GigApplication,
  NewAIPromptInput,
  NewAIToolInput,
  PricingTier,
} from '../types';

interface AdminPanelProps {
  adminToken: string | null;
  onUnlockSuccess: (token: string) => void;
  onLockAdmin: () => void;
  tools: AITool[];
  gigs: FreelanceGig[];
  prompts: AIPrompt[];
  applications: GigApplication[];
  onAddTool: (input: NewAIToolInput) => Promise<void>;
  onDeleteTool: (toolId: string) => Promise<void>;
  onDeleteGig: (gigId: string) => Promise<void>;
  onAddPrompt: (input: NewAIPromptInput) => Promise<void>;
  onDeletePrompt: (promptId: string) => Promise<void>;
  onResetDemoData: () => void;
  onBackToDirectory: () => void;
}

const CATEGORIES: Exclude<CategoryFilter, 'All'>[] = [
  'AI Chatbots',
  'Writing & Coding',
  'Image & Video',
  'Web Development',
];

const PRICING_OPTIONS: PricingTier[] = ['Free', 'Freemium', 'Paid'];

const pkrFormatter = new Intl.NumberFormat('en-PK');
const usdFormatter = new Intl.NumberFormat('en-US');

export function AdminPanel({
  adminToken,
  onUnlockSuccess,
  onLockAdmin,
  tools,
  gigs,
  prompts,
  applications,
  onAddTool,
  onDeleteTool,
  onDeleteGig,
  onAddPrompt,
  onDeletePrompt,
  onResetDemoData,
  onBackToDirectory,
}: AdminPanelProps) {
  // Secondary PIN Lock Screen state
  const [statusLoading, setStatusLoading] = useState(true);
  const [pinConfigured, setPinConfigured] = useState(true);
  const [pinInput, setPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [unlockError, setUnlockError] = useState('');
  const [unlockSubmitting, setUnlockSubmitting] = useState(false);

  // Dashboard creation tabs
  const [createTab, setCreateTab] = useState<'tool' | 'prompt'>('tool');

  // Tool creation form state
  const [name, setName] = useState('');
  const [toolCategory, setToolCategory] = useState<Exclude<CategoryFilter, 'All'>>('AI Chatbots');
  const [pricing, setPricing] = useState<PricingTier>('Freemium');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [toolError, setToolError] = useState('');
  const [toolSubmitting, setToolSubmitting] = useState(false);

  // Prompt creation form state
  const [promptTitle, setPromptTitle] = useState('');
  const [promptCategory, setPromptCategory] = useState<Exclude<CategoryFilter, 'All'>>('Writing & Coding');
  const [modelHint, setModelHint] = useState('');
  const [promptText, setPromptText] = useState('');
  const [promptError, setPromptError] = useState('');
  const [promptSubmitting, setPromptSubmitting] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  // Check server PIN status whenever locked
  useEffect(() => {
    if (adminToken) {
      setStatusLoading(false);
      return;
    }

    let active = true;
    setStatusLoading(true);
    setUnlockError('');

    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { pinConfigured?: boolean }) => {
        if (!active) return;
        setPinConfigured(Boolean(data.pinConfigured));
      })
      .catch(() => {
        if (!active) return;
        setUnlockError('Unable to reach the admin verification endpoint.');
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });

    return () => {
      active = false;
    };
  }, [adminToken]);

  const handlePinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setUnlockError('');

    const trimmedPin = pinInput.trim();
    if (!pinConfigured) {
      if (trimmedPin.length < 6) {
        setUnlockError('Admin PIN must be at least 6 characters.');
        return;
      }
      if (trimmedPin !== confirmPinInput.trim()) {
        setUnlockError('PIN confirmation does not match.');
        return;
      }
    } else if (!trimmedPin) {
      setUnlockError('Please enter your Admin PIN.');
      return;
    }

    setUnlockSubmitting(true);
    try {
      const endpoint = pinConfigured ? '/api/admin/unlock' : '/api/admin/setup';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: trimmedPin }),
      });
      const data = (await response.json()) as {
        unlocked?: boolean;
        token?: string;
        error?: string;
      };

      if (!response.ok || !data.unlocked || !data.token) {
        setUnlockError(data.error || 'Verification failed. Please check your PIN.');
        return;
      }

      setPinInput('');
      setConfirmPinInput('');
      setPinConfigured(true);
      onUnlockSuccess(data.token);
    } catch {
      setUnlockError('Network error while verifying Admin PIN.');
    } finally {
      setUnlockSubmitting(false);
    }
  };

  const handleAddToolSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setToolError('');

    if (name.trim().length < 2) {
      setToolError('Please enter a valid tool name.');
      return;
    }
    if (description.trim().length < 15) {
      setToolError('Please enter a short description (at least 15 characters).');
      return;
    }
    if (!url.trim().includes('.')) {
      setToolError('Please enter a valid website URL (e.g., https://example.com).');
      return;
    }

    setToolSubmitting(true);
    try {
      await onAddTool({
        name,
        category: toolCategory,
        pricing,
        description,
        url,
      });

      setName('');
      setToolCategory('AI Chatbots');
      setPricing('Freemium');
      setDescription('');
      setUrl('');
    } catch (err) {
      setToolError(
        err instanceof Error ? err.message : 'Failed to save AI tool.'
      );
    } finally {
      setToolSubmitting(false);
    }
  };

  const handleAddPromptSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPromptError('');

    if (promptTitle.trim().length < 4) {
      setPromptError('Please enter a descriptive prompt title.');
      return;
    }
    if (promptText.trim().length < 20) {
      setPromptError('Please enter the full prompt text (at least 20 characters).');
      return;
    }

    setPromptSubmitting(true);
    try {
      await onAddPrompt({
        title: promptTitle,
        category: promptCategory,
        promptText,
        modelHint,
      });

      setPromptTitle('');
      setPromptCategory('Writing & Coding');
      setModelHint('');
      setPromptText('');
    } catch (err) {
      setPromptError(
        err instanceof Error ? err.message : 'Failed to save AI prompt.'
      );
    } finally {
      setPromptSubmitting(false);
    }
  };

  const runDelete = async (id: string, fn: (targetId: string) => Promise<void>) => {
    setActionError('');
    setDeletingId(id);
    try {
      await fn(id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Delete action failed.');
    } finally {
      setDeletingId(null);
    }
  };

  // Secondary Secret PIN Lock Screen
  if (!adminToken) {
    return (
      <section className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <button
          type="button"
          onClick={onBackToDirectory}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Directory</span>
        </button>

        <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/95 p-6 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400 shrink-0">
              {pinConfigured ? (
                <Lock className="h-5 w-5" aria-hidden="true" />
              ) : (
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                {pinConfigured ? 'Admin PIN Required' : 'Set Admin PIN'}
              </h1>
              <p className="mt-0.5 text-xs text-slate-400">
                {pinConfigured
                  ? 'Enter your secret PIN to unlock directory management.'
                  : 'Create a first-run Admin PIN to secure this panel.'}
              </p>
            </div>
          </div>

          {statusLoading ? (
            <div className="flex items-center justify-center py-10 text-sm text-slate-400">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Checking security status...</span>
            </div>
          ) : (
            <form onSubmit={handlePinSubmit} className="mt-6 space-y-4">
              {!pinConfigured && (
                <div className="rounded-lg border border-blue-500/25 bg-blue-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-slate-300">
                  No <code className="font-mono text-blue-300">ADMIN_PIN</code> environment secret is set yet. Claim a PIN below to lock the Admin Panel immediately (setting <code className="font-mono text-blue-300">ADMIN_PIN</code> in Secrets later overrides this).
                </div>
              )}

              {unlockError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-300"
                >
                  {unlockError}
                </div>
              )}

              <div>
                <label htmlFor="admin-pin-input" className="block text-xs font-medium text-slate-300">
                  {pinConfigured ? 'Admin PIN / Password' : 'Choose Admin PIN (min 6 chars)'}
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-pin-input"
                    type={showPin ? 'text' : 'password'}
                    required
                    autoFocus
                    autoComplete="off"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Enter secret PIN"
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 pr-10 font-mono text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((prev) => !prev)}
                    aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-200"
                  >
                    {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {!pinConfigured && (
                <div>
                  <label htmlFor="admin-pin-confirm" className="block text-xs font-medium text-slate-300">
                    Confirm Admin PIN
                  </label>
                  <input
                    id="admin-pin-confirm"
                    type={showPin ? 'text' : 'password'}
                    required
                    autoComplete="off"
                    value={confirmPinInput}
                    onChange={(e) => setConfirmPinInput(e.target.value)}
                    placeholder="Re-enter secret PIN"
                    className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={unlockSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:from-blue-500 hover:to-purple-500 disabled:opacity-60 transition-colors"
              >
                {unlockSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{pinConfigured ? 'Unlock Admin Panel' : 'Save PIN & Unlock'}</span>
              </button>
            </form>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Admin Header */}
      <div className="flex flex-col gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBackToDirectory}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Directory</span>
          </button>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Admin Panel
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Add AI tools and prompts, moderate freelance gigs, and review submitted proposals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {!isSupabaseConfigured && (
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restore Default Listings</span>
            </button>
          )}

          <button
            type="button"
            onClick={onLockAdmin}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:border-amber-400/50 hover:bg-amber-500/20 transition-colors whitespace-nowrap shrink-0"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Lock Admin</span>
          </button>
        </div>
      </div>

      {/* Supabase Connection Info */}
      {!isSupabaseConfigured && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-blue-500/25 bg-blue-500/10 p-4 text-xs text-slate-200">
          <Database className="mt-0.5 h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold text-white">Local Preview Mode Active</p>
            <p className="mt-1 leading-relaxed text-slate-300">
              Set <code className="font-mono text-blue-300">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
              <code className="font-mono text-blue-300">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in your environment to sync{' '}
              <code className="font-mono text-blue-300">ai_tools</code>,{' '}
              <code className="font-mono text-blue-300">freelance_gigs</code>,{' '}
              <code className="font-mono text-blue-300">ai_prompts</code>, and{' '}
              <code className="font-mono text-blue-300">proposals</code> directly with Supabase.
            </p>
          </div>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-300"
        >
          {actionError}
        </div>
      )}

      {/* Summary Metrics Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs font-medium text-slate-400">Published AI Tools</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
            {tools.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs font-medium text-slate-400">AI Prompt Library</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
            {prompts.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs font-medium text-slate-400">Active Freelance Gigs</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
            {gigs.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs font-medium text-slate-400">Submitted Proposals</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
            {applications.length}
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Add AI Tool / Add AI Prompt Switcher */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-6">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
              <button
                type="button"
                onClick={() => setCreateTab('tool')}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                  createTab === 'tool'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Add AI Tool
              </button>
              <button
                type="button"
                onClick={() => setCreateTab('prompt')}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                  createTab === 'prompt'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Add AI Prompt
              </button>
            </div>

            {createTab === 'tool' ? (
              <form onSubmit={handleAddToolSubmit} className="mt-5 space-y-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    New AI Tool
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Saves directly to <code className="font-mono text-slate-300">ai_tools</code>.
                  </p>
                </div>

                {toolError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-300"
                  >
                    {toolError}
                  </div>
                )}

                <div>
                  <label htmlFor="admin-tool-name" className="block text-xs font-medium text-slate-300">
                    Tool Name
                  </label>
                  <input
                    id="admin-tool-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Claude 3.7"
                    className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="admin-tool-category" className="block text-xs font-medium text-slate-300">
                      Category
                    </label>
                    <select
                      id="admin-tool-category"
                      value={toolCategory}
                      onChange={(e) => setToolCategory(e.target.value as Exclude<CategoryFilter, 'All'>)}
                      className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="admin-tool-pricing" className="block text-xs font-medium text-slate-300">
                      Pricing
                    </label>
                    <select
                      id="admin-tool-pricing"
                      value={pricing}
                      onChange={(e) => setPricing(e.target.value as PricingTier)}
                      className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      {PRICING_OPTIONS.map((tier) => (
                        <option key={tier} value={tier}>
                          {tier}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-tool-url" className="block text-xs font-medium text-slate-300">
                    Official URL
                  </label>
                  <input
                    id="admin-tool-url"
                    type="text"
                    required
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://claude.ai"
                    className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label htmlFor="admin-tool-description" className="block text-xs font-medium text-slate-300">
                    Description
                  </label>
                  <textarea
                    id="admin-tool-description"
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Concise summary of what this AI tool does best..."
                    className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={toolSubmitting}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:from-blue-500 hover:to-purple-500 disabled:opacity-60 transition-colors"
                >
                  {toolSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Add Tool to Directory</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleAddPromptSubmit} className="mt-5 space-y-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    New AI Prompt
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Saves directly to <code className="font-mono text-slate-300">ai_prompts</code>.
                  </p>
                </div>

                {promptError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-300"
                  >
                    {promptError}
                  </div>
                )}

                <div>
                  <label htmlFor="admin-prompt-title" className="block text-xs font-medium text-slate-300">
                    Prompt Title
                  </label>
                  <input
                    id="admin-prompt-title"
                    type="text"
                    required
                    value={promptTitle}
                    onChange={(e) => setPromptTitle(e.target.value)}
                    placeholder="e.g., Technical Architecture Reviewer"
                    className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="admin-prompt-category" className="block text-xs font-medium text-slate-300">
                      Category
                    </label>
                    <select
                      id="admin-prompt-category"
                      value={promptCategory}
                      onChange={(e) => setPromptCategory(e.target.value as Exclude<CategoryFilter, 'All'>)}
                      className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="admin-prompt-model" className="block text-xs font-medium text-slate-300">
                      Recommended Model (Optional)
                    </label>
                    <input
                      id="admin-prompt-model"
                      type="text"
                      value={modelHint}
                      onChange={(e) => setModelHint(e.target.value)}
                      placeholder="e.g., ChatGPT / Claude"
                      className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-prompt-text" className="block text-xs font-medium text-slate-300">
                    Prompt Text
                  </label>
                  <textarea
                    id="admin-prompt-text"
                    rows={5}
                    required
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    placeholder="Write the full reusable prompt template with [VARIABLES]..."
                    className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={promptSubmitting}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:from-blue-500 hover:to-purple-500 disabled:opacity-60 transition-colors"
                >
                  {promptSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Add Prompt to Library</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Column: Manage Tools, Prompts, Gigs, and Proposals */}
        <div className="space-y-8 lg:col-span-7">
          {/* Manage AI Tools */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-6">
            <h2 className="font-display text-lg font-semibold text-white">
              AI Tools Directory ({tools.length})
            </h2>
            {tools.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">
                No tools currently listed. Use the form on the left to add one.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-800">
                {tools.map((tool) => (
                  <div
                    key={tool.id}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">{tool.name}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        {tool.category} · {tool.pricing}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === tool.id}
                      onClick={() => runDelete(tool.id, onDeleteTool)}
                      aria-label={`Delete ${tool.name}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-red-400 hover:border-red-500/30 hover:bg-red-500/10 disabled:opacity-50 transition-colors shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Manage AI Prompts */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-6">
            <h2 className="font-display text-lg font-semibold text-white">
              AI Prompt Library ({prompts.length})
            </h2>
            {prompts.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">
                No prompts currently listed. Switch to &ldquo;Add AI Prompt&rdquo; on the left to publish one.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-800">
                {prompts.map((prompt) => (
                  <div
                    key={prompt.id}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">{prompt.title}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        {prompt.category}
                        {prompt.modelHint ? ` · ${prompt.modelHint}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === prompt.id}
                      onClick={() => runDelete(prompt.id, onDeletePrompt)}
                      aria-label={`Delete ${prompt.title}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-red-400 hover:border-red-500/30 hover:bg-red-500/10 disabled:opacity-50 transition-colors shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Manage Freelance Gigs */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-6">
            <h2 className="font-display text-lg font-semibold text-white">
              Freelance Gigs ({gigs.length})
            </h2>
            {gigs.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">
                No active freelance gigs right now.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-800">
                {gigs.map((gig) => (
                  <div
                    key={gig.id}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">{gig.title}</p>
                      <p className="mt-0.5 truncate font-mono text-xs tabular-nums text-slate-400">
                        {gig.category} · {pkrFormatter.format(gig.budgetPkr)} PKR / $
                        {usdFormatter.format(gig.budgetUsd)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === gig.id}
                      onClick={() => runDelete(gig.id, onDeleteGig)}
                      aria-label={`Delete ${gig.title}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-red-400 hover:border-red-500/30 hover:bg-red-500/10 disabled:opacity-50 transition-colors shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Proposals */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-6">
            <h2 className="font-display text-lg font-semibold text-white">
              Recent Proposals ({applications.length})
            </h2>
            {applications.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">
                Proposals submitted via the &ldquo;Apply Now&rdquo; modal will appear here.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-800">
                {applications.map((app) => (
                  <div key={app.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-white">
                        {app.freelancerName}{' '}
                        <span className="text-xs font-normal text-slate-400">({app.email})</span>
                      </p>
                      <span className="font-mono text-xs tabular-nums text-emerald-400">
                        {app.bidAmount}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-blue-400">{app.gigTitle}</p>
                    <p className="mt-1 text-xs text-slate-400">{app.pitch}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
