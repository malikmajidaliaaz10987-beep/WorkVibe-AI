import { SEED_GIGS, SEED_PROMPTS, SEED_TOOLS } from '../data/seedData';
import { isSupabaseConfigured, sanitizeExternalUrl, supabase } from '../lib/supabaseClient';
import type {
  AIPrompt,
  AITool,
  CategoryFilter,
  FreelanceGig,
  GigApplication,
  NewAIPromptInput,
  NewAIToolInput,
  NewGigInput,
  PricingTier,
} from '../types';

const STORAGE_KEYS = {
  TOOLS: 'workvibe_ai_tools_v1',
  GIGS: 'workvibe_freelance_gigs_v1',
  PROMPTS: 'workvibe_ai_prompts_v1',
  SAVED_TOOL_IDS: 'workvibe_saved_tool_ids_v1',
  APPLICATIONS: 'workvibe_gig_applications_v1',
} as const;

const VALID_CATEGORIES = new Set<Exclude<CategoryFilter, 'All'>>([
  'Writing & Coding',
  'Image & Video',
  'AI Chatbots',
  'Web Development',
]);

const VALID_PRICING = new Set<PricingTier>(['Free', 'Freemium', 'Paid']);

function normalizeCategory(value: unknown): Exclude<CategoryFilter, 'All'> {
  if (typeof value === 'string' && VALID_CATEGORIES.has(value as Exclude<CategoryFilter, 'All'>)) {
    return value as Exclude<CategoryFilter, 'All'>;
  }
  return 'AI Chatbots';
}

function normalizePricing(value: unknown): PricingTier {
  if (typeof value === 'string' && VALID_PRICING.has(value as PricingTier)) {
    return value as PricingTier;
  }
  return 'Freemium';
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues in restricted browsers
  }
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// Row mappers supporting standard Supabase snake_case and camelCase column aliases
function mapToolRow(row: Record<string, unknown>): AITool {
  return {
    id: String(row.id ?? createId('tool')),
    name: String(row.name ?? 'Untitled Tool'),
    category: normalizeCategory(row.category),
    pricing: normalizePricing(row.pricing),
    description: String(row.description ?? ''),
    url: sanitizeExternalUrl(String(row.url ?? '')),
    createdAt: String(row.created_at ?? row.createdAt ?? new Date().toISOString()),
  };
}

function mapGigRow(row: Record<string, unknown>): FreelanceGig {
  return {
    id: String(row.id ?? createId('gig')),
    title: String(row.title ?? 'Untitled Gig'),
    category: normalizeCategory(row.category),
    budgetPkr: Number(row.budget_pkr ?? row.budgetPkr ?? 0),
    budgetUsd: Number(row.budget_usd ?? row.budgetUsd ?? 0),
    description: String(row.description ?? ''),
    contact: String(row.contact ?? ''),
    clientName: String(row.client_name ?? row.clientName ?? 'Verified Client'),
    timeline: String(row.timeline ?? 'Flexible'),
    userId: (row.user_id ?? row.userId ?? null) as string | null,
    createdAt: String(row.created_at ?? row.createdAt ?? new Date().toISOString()),
  };
}

function mapPromptRow(row: Record<string, unknown>): AIPrompt {
  return {
    id: String(row.id ?? createId('prompt')),
    title: String(row.title ?? 'Untitled Prompt'),
    category: normalizeCategory(row.category),
    promptText: String(row.prompt_text ?? row.promptText ?? row.prompt ?? row.content ?? ''),
    modelHint: row.model_hint || row.modelHint ? String(row.model_hint ?? row.modelHint) : undefined,
    createdAt: String(row.created_at ?? row.createdAt ?? new Date().toISOString()),
  };
}

function mapProposalRow(row: Record<string, unknown>): GigApplication {
  return {
    id: String(row.id ?? createId('app')),
    gigId: String(row.gig_id ?? row.gigId ?? ''),
    gigTitle: String(row.gig_title ?? row.gigTitle ?? ''),
    freelancerName: String(row.freelancer_name ?? row.freelancerName ?? ''),
    email: String(row.email ?? ''),
    bidAmount: String(row.bid_amount ?? row.bidAmount ?? ''),
    pitch: String(row.pitch ?? ''),
    userId: (row.user_id ?? row.userId ?? null) as string | null,
    submittedAt: String(row.created_at ?? row.submitted_at ?? row.submittedAt ?? new Date().toISOString()),
  };
}

export interface InitialDirectoryPayload {
  tools: AITool[];
  gigs: FreelanceGig[];
  prompts: AIPrompt[];
  proposals: GigApplication[];
  connectedToSupabase: boolean;
  warnings: string[];
}

export const workvibeService = {
  // --- Initial Load from Supabase (`ai_tools`, `freelance_gigs`, `ai_prompts`, `proposals`) ---
  async fetchAllData(): Promise<InitialDirectoryPayload> {
    if (!isSupabaseConfigured || !supabase) {
      return {
        tools: readStorage<AITool[]>(STORAGE_KEYS.TOOLS, SEED_TOOLS),
        gigs: readStorage<FreelanceGig[]>(STORAGE_KEYS.GIGS, SEED_GIGS),
        prompts: readStorage<AIPrompt[]>(STORAGE_KEYS.PROMPTS, SEED_PROMPTS),
        proposals: readStorage<GigApplication[]>(STORAGE_KEYS.APPLICATIONS, []),
        connectedToSupabase: false,
        warnings: [],
      };
    }

    const warnings: string[] = [];
    const [toolsRes, gigsRes, promptsRes, proposalsRes] = await Promise.all([
      supabase.from('ai_tools').select('*').order('created_at', { ascending: false }),
      supabase.from('freelance_gigs').select('*').order('created_at', { ascending: false }),
      supabase.from('ai_prompts').select('*').order('created_at', { ascending: false }),
      supabase.from('proposals').select('*').order('created_at', { ascending: false }),
    ]);

    let tools: AITool[];
    if (toolsRes.error) {
      warnings.push(`ai_tools: ${toolsRes.error.message}`);
      tools = readStorage<AITool[]>(STORAGE_KEYS.TOOLS, SEED_TOOLS);
    } else {
      tools = (toolsRes.data ?? []).map((row) => mapToolRow(row as Record<string, unknown>));
    }

    let gigs: FreelanceGig[];
    if (gigsRes.error) {
      warnings.push(`freelance_gigs: ${gigsRes.error.message}`);
      gigs = readStorage<FreelanceGig[]>(STORAGE_KEYS.GIGS, SEED_GIGS);
    } else {
      gigs = (gigsRes.data ?? []).map((row) => mapGigRow(row as Record<string, unknown>));
    }

    let prompts: AIPrompt[];
    if (promptsRes.error) {
      warnings.push(`ai_prompts: ${promptsRes.error.message}`);
      prompts = readStorage<AIPrompt[]>(STORAGE_KEYS.PROMPTS, SEED_PROMPTS);
    } else {
      prompts = (promptsRes.data ?? []).map((row) => mapPromptRow(row as Record<string, unknown>));
    }

    let proposals: GigApplication[] = [];
    if (!proposalsRes.error && proposalsRes.data) {
      proposals = proposalsRes.data.map((row) => mapProposalRow(row as Record<string, unknown>));
    } else {
      proposals = readStorage<GigApplication[]>(STORAGE_KEYS.APPLICATIONS, []);
    }

    return {
      tools,
      gigs,
      prompts,
      proposals,
      connectedToSupabase: true,
      warnings,
    };
  },

  // --- AI Tools ---
  async addTool(input: NewAIToolInput): Promise<AITool> {
    const cleanUrl = sanitizeExternalUrl(input.url);
    if (cleanUrl === '#') {
      throw new Error('Please enter a valid http:// or https:// website URL.');
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('ai_tools')
        .insert([
          {
            name: input.name.trim(),
            category: input.category,
            pricing: input.pricing,
            description: input.description.trim(),
            url: cleanUrl,
          },
        ])
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }
      return mapToolRow(data as Record<string, unknown>);
    }

    const existing = readStorage<AITool[]>(STORAGE_KEYS.TOOLS, SEED_TOOLS);
    const newTool: AITool = {
      id: createId('tool'),
      name: input.name.trim(),
      category: input.category,
      pricing: input.pricing,
      description: input.description.trim(),
      url: cleanUrl,
      createdAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.TOOLS, [newTool, ...existing]);
    return newTool;
  },

  async deleteTool(toolId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('ai_tools').delete().eq('id', toolId);
      if (error) {
        throw new Error(error.message);
      }
      return;
    }

    const existing = readStorage<AITool[]>(STORAGE_KEYS.TOOLS, SEED_TOOLS);
    writeStorage(
      STORAGE_KEYS.TOOLS,
      existing.filter((tool) => tool.id !== toolId)
    );
  },

  // --- Bookmarks (Local user preferences) ---
  getSavedToolIds(): string[] {
    return readStorage<string[]>(STORAGE_KEYS.SAVED_TOOL_IDS, []);
  },

  toggleSavedTool(toolId: string): string[] {
    const current = this.getSavedToolIds();
    const exists = current.includes(toolId);
    const updated = exists ? current.filter((id) => id !== toolId) : [...current, toolId];
    writeStorage(STORAGE_KEYS.SAVED_TOOL_IDS, updated);
    return updated;
  },

  // --- Freelance Gigs ---
  async addGig(input: NewGigInput, userId?: string | null): Promise<FreelanceGig> {
    const budgetPkr = Math.max(0, Math.round(input.budgetPkr));
    const budgetUsd = Math.max(0, Math.round(input.budgetUsd));
    const clientName = input.clientName?.trim() || 'Verified Client';
    const timeline = input.timeline?.trim() || 'Flexible';

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('freelance_gigs')
        .insert([
          {
            title: input.title.trim(),
            category: input.category,
            budget_pkr: budgetPkr,
            budget_usd: budgetUsd,
            description: input.description.trim(),
            contact: input.contact.trim(),
            client_name: clientName,
            timeline,
            ...(userId ? { user_id: userId } : {}),
          },
        ])
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }
      return mapGigRow(data as Record<string, unknown>);
    }

    const existing = readStorage<FreelanceGig[]>(STORAGE_KEYS.GIGS, SEED_GIGS);
    const newGig: FreelanceGig = {
      id: createId('gig'),
      title: input.title.trim(),
      category: input.category,
      budgetPkr,
      budgetUsd,
      description: input.description.trim(),
      contact: input.contact.trim(),
      clientName,
      timeline,
      userId: userId ?? null,
      createdAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.GIGS, [newGig, ...existing]);
    return newGig;
  },

  async deleteGig(gigId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('freelance_gigs').delete().eq('id', gigId);
      if (error) {
        throw new Error(error.message);
      }
      return;
    }

    const existing = readStorage<FreelanceGig[]>(STORAGE_KEYS.GIGS, SEED_GIGS);
    writeStorage(
      STORAGE_KEYS.GIGS,
      existing.filter((gig) => gig.id !== gigId)
    );
  },

  // --- AI Prompt Library (`ai_prompts`) ---
  async addPrompt(input: NewAIPromptInput): Promise<AIPrompt> {
    const modelHint = input.modelHint?.trim() || undefined;

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('ai_prompts')
        .insert([
          {
            title: input.title.trim(),
            category: input.category,
            prompt_text: input.promptText.trim(),
            ...(modelHint ? { model_hint: modelHint } : {}),
          },
        ])
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }
      return mapPromptRow(data as Record<string, unknown>);
    }

    const existing = readStorage<AIPrompt[]>(STORAGE_KEYS.PROMPTS, SEED_PROMPTS);
    const newPrompt: AIPrompt = {
      id: createId('prompt'),
      title: input.title.trim(),
      category: input.category,
      promptText: input.promptText.trim(),
      modelHint,
      createdAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.PROMPTS, [newPrompt, ...existing]);
    return newPrompt;
  },

  async deletePrompt(promptId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('ai_prompts').delete().eq('id', promptId);
      if (error) {
        throw new Error(error.message);
      }
      return;
    }

    const existing = readStorage<AIPrompt[]>(STORAGE_KEYS.PROMPTS, SEED_PROMPTS);
    writeStorage(
      STORAGE_KEYS.PROMPTS,
      existing.filter((p) => p.id !== promptId)
    );
  },

  // --- Gig Proposals (`proposals` table) ---
  async submitApplication(
    payload: Omit<GigApplication, 'id' | 'submittedAt'>
  ): Promise<GigApplication> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('proposals')
        .insert([
          {
            gig_id: payload.gigId,
            gig_title: payload.gigTitle,
            freelancer_name: payload.freelancerName.trim(),
            email: payload.email.trim(),
            bid_amount: payload.bidAmount.trim(),
            pitch: payload.pitch.trim(),
            ...(payload.userId ? { user_id: payload.userId } : {}),
          },
        ])
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }
      return mapProposalRow(data as Record<string, unknown>);
    }

    const existing = readStorage<GigApplication[]>(STORAGE_KEYS.APPLICATIONS, []);
    const entry: GigApplication = {
      ...payload,
      id: createId('app'),
      submittedAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.APPLICATIONS, [entry, ...existing]);
    return entry;
  },

  resetLocalDemoData(): {
    tools: AITool[];
    gigs: FreelanceGig[];
    prompts: AIPrompt[];
  } {
    writeStorage(STORAGE_KEYS.TOOLS, SEED_TOOLS);
    writeStorage(STORAGE_KEYS.GIGS, SEED_GIGS);
    writeStorage(STORAGE_KEYS.PROMPTS, SEED_PROMPTS);
    return { tools: SEED_TOOLS, gigs: SEED_GIGS, prompts: SEED_PROMPTS };
  },
};
