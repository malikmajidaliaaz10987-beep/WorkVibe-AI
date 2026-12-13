/**
 * Domain types for WorkVibe AI.
 * Mapped directly to Supabase PostgreSQL tables:
 * - `ai_tools`
 * - `freelance_gigs`
 * - `ai_prompts`
 * - `proposals`
 */

export type PricingTier = 'Free' | 'Freemium' | 'Paid';

export type CategoryFilter =
  | 'All'
  | 'Writing & Coding'
  | 'Image & Video'
  | 'AI Chatbots'
  | 'Web Development';

export type ActiveView =
  | 'directory'
  | 'tools'
  | 'gigs'
  | 'prompts'
  | 'saved'
  | 'admin';

export interface AITool {
  id: string;
  name: string;
  category: Exclude<CategoryFilter, 'All'>;
  pricing: PricingTier;
  description: string;
  url: string;
  createdAt: string;
}

export interface FreelanceGig {
  id: string;
  title: string;
  category: Exclude<CategoryFilter, 'All'>;
  budgetPkr: number;
  budgetUsd: number;
  description: string;
  contact: string;
  clientName: string;
  timeline: string;
  userId?: string | null;
  createdAt: string;
}

export interface AIPrompt {
  id: string;
  title: string;
  category: Exclude<CategoryFilter, 'All'>;
  promptText: string;
  modelHint?: string;
  createdAt: string;
}

export interface GigApplication {
  id: string;
  gigId: string;
  gigTitle: string;
  freelancerName: string;
  email: string;
  bidAmount: string;
  pitch: string;
  userId?: string | null;
  submittedAt: string;
}

export interface NewAIToolInput {
  name: string;
  category: Exclude<CategoryFilter, 'All'>;
  pricing: PricingTier;
  description: string;
  url: string;
}

export interface NewGigInput {
  title: string;
  category: Exclude<CategoryFilter, 'All'>;
  budgetPkr: number;
  budgetUsd: number;
  description: string;
  contact: string;
  clientName?: string;
  timeline?: string;
}

export interface NewAIPromptInput {
  title: string;
  category: Exclude<CategoryFilter, 'All'>;
  promptText: string;
  modelHint?: string;
}
