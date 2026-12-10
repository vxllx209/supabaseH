import { supabase } from './supabase';
import type { Activity, BudgetLevel, CompanyType, Mood } from '../types';

const MOOD_SET = new Set<Mood>(['creativo', 'tranquilo', 'con energía', 'social', 'curioso']);
const BUDGET_SET = new Set<BudgetLevel>(['gratis', 'bajo', 'flexible']);
const COMPANY_SET = new Set<CompanyType>(['solo', 'amigos', 'familia']);

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === 'string');
}

function asMood(value: unknown): Mood {
  return typeof value === 'string' && MOOD_SET.has(value as Mood) ? (value as Mood) : 'tranquilo';
}

function asBudget(value: unknown): BudgetLevel {
  return typeof value === 'string' && BUDGET_SET.has(value as BudgetLevel)
    ? (value as BudgetLevel)
    : 'gratis';
}

function asCompanies(value: unknown): CompanyType[] {
  return asStringArray(value).filter((item): item is CompanyType =>
    COMPANY_SET.has(item as CompanyType),
  );
}

function asNullableText(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

export function normalizeActivity(row: Record<string, unknown>): Activity {
  return {
    id: String(row.id),
    title: typeof row.title === 'string' ? row.title : 'Plan sin título',
    description: typeof row.description === 'string' ? row.description : '',
    category: typeof row.category === 'string' ? row.category : 'Ideas',
    mood: asMood(row.mood),
    duration_minutes:
      typeof row.duration_minutes === 'number' && row.duration_minutes > 0
        ? row.duration_minutes
        : 15,
    budget_level: asBudget(row.budget_level),
    company_types: asCompanies(row.company_types),
    materials: asStringArray(row.materials),
    steps: asStringArray(row.steps),
    adaptation_solo: asNullableText(row.adaptation_solo),
    adaptation_friends: asNullableText(row.adaptation_friends),
    adaptation_family: asNullableText(row.adaptation_family),
    is_featured: row.is_featured === true,
    is_published: row.is_published !== false,
    created_at: typeof row.created_at === 'string' ? row.created_at : new Date(0).toISOString(),
  };
}

export async function fetchPublishedActivities(): Promise<Activity[]> {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }

  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .eq('is_published', true)
    .order('title', { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => normalizeActivity(row as Record<string, unknown>));
}

export async function fetchFavoriteActivityIds(userId: string): Promise<string[]> {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }

  const { data, error } = await supabase
    .from('favorites')
    .select('activity_id')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? [])
    .map((row) => (row as { activity_id?: unknown }).activity_id)
    .filter((id): id is string => typeof id === 'string');
}

export async function addFavorite(userId: string, activityId: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }

  const { error } = await supabase
    .from('favorites')
    .insert({ user_id: userId, activity_id: activityId });

  if (error) {
    throw error;
  }
}

export async function removeFavorite(userId: string, activityId: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }

  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('user_id', userId)
    .eq('activity_id', activityId);

  if (error) {
    throw error;
  }
}
