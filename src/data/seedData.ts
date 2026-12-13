import type { AIPrompt, AITool, CategoryFilter, FreelanceGig } from '../types';

export const CATEGORY_FILTERS: CategoryFilter[] = [
  'All',
  'Writing & Coding',
  'Image & Video',
  'AI Chatbots',
  'Web Development',
];

export const SEED_TOOLS: AITool[] = [
  {
    id: 'tool-chatgpt',
    name: 'ChatGPT',
    category: 'AI Chatbots',
    pricing: 'Freemium',
    description:
      'Conversational reasoning assistant for drafting copy, debugging code, analyzing documents, and automating daily research workflows.',
    url: 'https://chatgpt.com',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'tool-midjourney',
    name: 'Midjourney',
    category: 'Image & Video',
    pricing: 'Paid',
    description:
      'High-detail generative imagery engine for brand concepts, editorial artwork, product mockups, and lighting-accurate visual assets.',
    url: 'https://www.midjourney.com',
    createdAt: '2026-12-02T10:30:00Z',
  },
  {
    id: 'tool-cursor',
    name: 'Cursor AI',
    category: 'Writing & Coding',
    pricing: 'Freemium',
    description:
      'AI-native code editor with full-repository context, multi-file refactoring, and inline terminal debugging for rapid software shipping.',
    url: 'https://www.cursor.com',
    createdAt: '2026-12-03T11:15:00Z',
  },
  {
    id: 'tool-runway',
    name: 'Runway Gen-3',
    category: 'Image & Video',
    pricing: 'Paid',
    description:
      'Cinematic text-to-video and image-to-video suite built for commercial motion ads, camera control, and frame-consistent visual storytelling.',
    url: 'https://runwayml.com',
    createdAt: '2026-12-04T14:20:00Z',
  },
  {
    id: 'tool-elevenlabs',
    name: 'ElevenLabs',
    category: 'Image & Video',
    pricing: 'Freemium',
    description:
      'Studio-grade neural voice synthesis and multilingual dubbing platform for video ads, product explainers, and interactive voice agents.',
    url: 'https://elevenlabs.io',
    createdAt: '2026-12-05T16:45:00Z',
  },
  {
    id: 'tool-perplexity',
    name: 'Perplexity',
    category: 'Writing & Coding',
    pricing: 'Free',
    description:
      'Citation-backed AI answer engine that synthesizes live web sources into structured technical briefs and market research summaries.',
    url: 'https://www.perplexity.ai',
    createdAt: '2026-12-06T08:10:00Z',
  },
];

export const SEED_GIGS: FreelanceGig[] = [
  {
    id: 'gig-ecommerce-chatbot',
    title: 'Build a Custom AI Chatbot for E-commerce',
    category: 'AI Chatbots',
    budgetPkr: 45000,
    budgetUsd: 160,
    description:
      'Need a custom RAG-powered shopping assistant integrated with our Shopify storefront to answer sizing questions, track orders, and recommend bundles.',
    contact: 'hiring@kestrelcommerce.pk',
    clientName: 'Kestrel Commerce',
    timeline: '2 weeks',
    createdAt: '2026-12-10T09:00:00Z',
  },
  {
    id: 'gig-nextjs-supabase',
    title: 'Next.js & Supabase SaaS Landing Page',
    category: 'Web Development',
    budgetPkr: 70000,
    budgetUsd: 250,
    description:
      'Looking for a frontend specialist to craft a dark-mode conversion landing page in Next.js App Router with Supabase waitlist auth and Stripe pricing.',
    contact: '+92 300 5550192',
    clientName: 'Vektor Labs',
    timeline: '10 days',
    createdAt: '2026-12-11T12:30:00Z',
  },
  {
    id: 'gig-ai-video-ads',
    title: 'AI Video Ads Creator',
    category: 'Image & Video',
    budgetPkr: 35000,
    budgetUsd: 125,
    description:
      'Produce 6 short-form vertical product ad variations using Runway Gen-3 and ElevenLabs voiceovers tailored for Meta and TikTok performance campaigns.',
    contact: 'creative@northstarbrand.io',
    clientName: 'Northstar Studio',
    timeline: '1 week',
    createdAt: '2026-12-12T15:00:00Z',
  },
  {
    id: 'gig-prompt-engineer',
    title: 'Prompt Engineer for Customer Support',
    category: 'Writing & Coding',
    budgetPkr: 56000,
    budgetUsd: 200,
    description:
      'Design, benchmark, and document structured system prompts and evaluation rubrics to reduce ticket escalation rates across our fintech helpdesk.',
    contact: 'ops@paybridge.co',
    clientName: 'PayBridge Ops',
    timeline: '3 weeks',
    createdAt: '2026-12-12T18:20:00Z',
  },
];

export const SEED_PROMPTS: AIPrompt[] = [
  {
    id: 'prompt-saas-landing-copy',
    title: 'High-Converting SaaS Hero & Offer Architect',
    category: 'Writing & Coding',
    modelHint: 'ChatGPT / Claude',
    promptText:
      'Act as a senior conversion copywriter. Given [PRODUCT_NAME], [TARGET_AUDIENCE], and [CORE_PAIN_POINT], generate 3 concise hero headlines (max 9 words), 1 outcome-driven subheadline (max 22 words), and 3 objection-busting proof bullets without generic buzzwords.',
    createdAt: '2026-12-08T10:00:00Z',
  },
  {
    id: 'prompt-rag-support-agent',
    title: 'E-Commerce Order & Sizing Support System Prompt',
    category: 'AI Chatbots',
    modelHint: 'GPT-4o / Gemini',
    promptText:
      'You are an accurate storefront assistant for [BRAND_NAME]. Answer strictly using the provided catalog and order context. If a size is borderline, recommend the larger fit and cite the chest/waist measurements. Never invent tracking statuses; if missing, ask for the order ID and email.',
    createdAt: '2026-12-09T11:30:00Z',
  },
  {
    id: 'prompt-runway-ad-scene',
    title: 'Product Launch Cinematic Ad Shot Sequence',
    category: 'Image & Video',
    modelHint: 'Runway Gen-3 / Midjourney',
    promptText:
      'Macro studio tracking shot of [PRODUCT] resting on matte dark slate, dramatic rim lighting in cool cobalt blue and soft violet, crisp metallic reflections, slow 24fps dolly push-in, shallow depth of field, commercial broadcast look, zero text overlays.',
    createdAt: '2026-12-10T14:15:00Z',
  },
  {
    id: 'prompt-nextjs-rls-audit',
    title: 'Next.js + Supabase RLS & Schema Reviewer',
    category: 'Web Development',
    modelHint: 'Cursor AI / Claude',
    promptText:
      'Review this PostgreSQL schema and Supabase Row-Level Security policy for [TABLE_NAME]. Identify any missing auth.uid() checks on INSERT/UPDATE/DELETE, verify indexes on foreign keys, and output idempotent SQL migrations with least-privilege policies.',
    createdAt: '2026-12-11T16:45:00Z',
  },
];
