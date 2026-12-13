import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, X } from 'lucide-react';
import type { CategoryFilter, NewGigInput } from '../types';

interface PostGigModalProps {
  isOpen: boolean;
  userEmail: string | null;
  onClose: () => void;
  onCreateGig: (input: NewGigInput) => Promise<void>;
}

const GIG_CATEGORIES: Exclude<CategoryFilter, 'All'>[] = [
  'AI Chatbots',
  'Web Development',
  'Image & Video',
  'Writing & Coding',
];

export function PostGigModal({
  isOpen,
  userEmail,
  onClose,
  onCreateGig,
}: PostGigModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Exclude<CategoryFilter, 'All'>>('AI Chatbots');
  const [budgetPkr, setBudgetPkr] = useState('45000');
  const [budgetUsd, setBudgetUsd] = useState('160');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [clientName, setClientName] = useState('');
  const [timeline, setTimeline] = useState('2 weeks');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && userEmail && !contact) {
      setContact(userEmail);
    }
  }, [isOpen, userEmail, contact]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePkrChange = (val: string) => {
    setBudgetPkr(val);
    const num = Number(val);
    if (!Number.isNaN(num) && num > 0) {
      setBudgetUsd(String(Math.max(1, Math.round(num / 278))));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const pkr = Number(budgetPkr);
    const usd = Number(budgetUsd);

    if (title.trim().length < 5) {
      setError('Please enter a descriptive gig title (at least 5 characters).');
      return;
    }
    if (Number.isNaN(pkr) || pkr <= 0 || Number.isNaN(usd) || usd <= 0) {
      setError('Please enter valid positive budget amounts in PKR and USD.');
      return;
    }
    if (description.trim().length < 20) {
      setError('Please describe the project scope (at least 20 characters).');
      return;
    }
    if (!contact.trim()) {
      setError('Please provide a client email address or WhatsApp number.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreateGig({
        title,
        category,
        budgetPkr: pkr,
        budgetUsd: usd,
        description,
        contact,
        clientName,
        timeline,
      });

      setTitle('');
      setCategory('AI Chatbots');
      setBudgetPkr('45000');
      setBudgetUsd('160');
      setDescription('');
      setContact(userEmail ?? '');
      setClientName('');
      setTimeline('2 weeks');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not publish gig. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-gig-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2
              id="post-gig-modal-title"
              className="font-display text-xl font-bold text-white"
            >
              Post a Freelance Gig
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Publish directly to the WorkVibe AI marketplace for instant freelancer visibility.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close post a gig modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-950 text-slate-400 hover:text-white transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-300"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="gig-title" className="block text-xs font-medium text-slate-300">
              Project Title
            </label>
            <input
              id="gig-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Build an AI Voice Appointment Agent"
              className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="gig-category" className="block text-xs font-medium text-slate-300">
                Category
              </label>
              <select
                id="gig-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as Exclude<CategoryFilter, 'All'>)}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {GIG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="gig-client" className="block text-xs font-medium text-slate-300">
                Company / Client Name
              </label>
              <input
                id="gig-client"
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g., Horizon Digital"
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="gig-budget-pkr" className="block text-xs font-medium text-slate-300">
                Budget (PKR)
              </label>
              <input
                id="gig-budget-pkr"
                type="number"
                min={500}
                required
                value={budgetPkr}
                onChange={(e) => handlePkrChange(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 font-mono text-sm tabular-nums text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label htmlFor="gig-budget-usd" className="block text-xs font-medium text-slate-300">
                Budget (USD)
              </label>
              <input
                id="gig-budget-usd"
                type="number"
                min={5}
                required
                value={budgetUsd}
                onChange={(e) => setBudgetUsd(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 font-mono text-sm tabular-nums text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label htmlFor="gig-timeline" className="block text-xs font-medium text-slate-300">
                Timeline
              </label>
              <input
                id="gig-timeline"
                type="text"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                placeholder="e.g., 2 weeks"
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="gig-description" className="block text-xs font-medium text-slate-300">
              Project Description
            </label>
            <textarea
              id="gig-description"
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline key deliverables, preferred AI stack, and project expectations..."
              className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label htmlFor="gig-contact" className="block text-xs font-medium text-slate-300">
              Contact Email or WhatsApp
            </label>
            <input
              id="gig-contact"
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="e.g., founder@company.com or +92 300 1234567"
              className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:from-blue-500 hover:to-purple-500 disabled:opacity-60 transition-colors"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>Publish Gig</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
