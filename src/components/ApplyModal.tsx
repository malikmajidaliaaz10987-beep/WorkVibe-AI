import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import type { FreelanceGig, GigApplication } from '../types';

interface ApplyModalProps {
  gig: FreelanceGig | null;
  userEmail: string | null;
  userId: string | null;
  onClose: () => void;
  onSubmitApplication: (
    payload: Omit<GigApplication, 'id' | 'submittedAt'>
  ) => Promise<void>;
}

const pkrFormatter = new Intl.NumberFormat('en-PK');
const usdFormatter = new Intl.NumberFormat('en-US');

export function ApplyModal({
  gig,
  userEmail,
  userId,
  onClose,
  onSubmitApplication,
}: ApplyModalProps) {
  const [freelancerName, setFreelancerName] = useState('');
  const [email, setEmail] = useState('');
  const [bidAmount, setBidAmount] = useState('');
  const [pitch, setPitch] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (gig) {
      setFreelancerName('');
      setEmail(userEmail ?? '');
      setBidAmount(
        `${pkrFormatter.format(gig.budgetPkr)} PKR ($${usdFormatter.format(gig.budgetUsd)})`
      );
      setPitch('');
      setError('');
      setSubmitting(false);
      setSubmitted(false);
    }
  }, [gig, userEmail]);

  useEffect(() => {
    if (!gig) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gig, onClose]);

  if (!gig) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!freelancerName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!bidAmount.trim()) {
      setError('Please specify your proposed bid amount.');
      return;
    }
    if (pitch.trim().length < 15) {
      setError('Please write a short pitch (at least 15 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitApplication({
        gigId: gig.id,
        gigTitle: gig.title,
        freelancerName: freelancerName.trim(),
        email: email.trim(),
        bidAmount: bidAmount.trim(),
        pitch: pitch.trim(),
        userId,
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save proposal. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-blue-400">{gig.category}</p>
            <h2
              id="apply-modal-title"
              className="mt-1 font-display text-lg font-bold text-white"
            >
              {gig.title}
            </h2>
            <p className="mt-1 font-mono text-xs tabular-nums text-emerald-400">
              Budget: {pkrFormatter.format(gig.budgetPkr)} PKR / $
              {usdFormatter.format(gig.budgetUsd)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-950 text-slate-400 hover:text-white transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-white">
              Proposal Submitted
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-400">
              Your application for <span className="text-slate-200">{gig.title}</span> has been saved for{' '}
              <span className="text-slate-200">{gig.clientName}</span>.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-blue-500 hover:to-purple-500 transition-colors"
            >
              Back to Marketplace
            </button>
          </div>
        ) : (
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
              <label htmlFor="apply-name" className="block text-xs font-medium text-slate-300">
                Your Name
              </label>
              <input
                id="apply-name"
                type="text"
                required
                value={freelancerName}
                onChange={(e) => setFreelancerName(e.target.value)}
                placeholder="e.g., Zainab Tariq"
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="apply-email" className="block text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <input
                  id="apply-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label htmlFor="apply-bid" className="block text-xs font-medium text-slate-300">
                  Your Bid Amount
                </label>
                <input
                  id="apply-bid"
                  type="text"
                  required
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  placeholder="e.g., 45,000 PKR / $160"
                  className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="apply-pitch" className="block text-xs font-medium text-slate-300">
                Short Pitch &amp; Relevant Experience
              </label>
              <textarea
                id="apply-pitch"
                rows={4}
                required
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="Briefly describe how you will deliver this project, relevant AI tools you use, and your timeline..."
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
                <span>Submit Proposal</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
