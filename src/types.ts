export type Mood = 'creativo' | 'tranquilo' | 'con energía' | 'social' | 'curioso';

export type BudgetLevel = 'gratis' | 'bajo' | 'flexible';

export type CompanyType = 'solo' | 'amigos' | 'familia';

export type DurationBucket = '10-15' | '30' | '60+';

export interface ActivityFilters {
  mood: Mood | null;
  duration: DurationBucket | null;
  budget: BudgetLevel | null;
  company: CompanyType | null;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  category: string;
  mood: Mood;
  duration_minutes: number;
  budget_level: BudgetLevel;
  company_types: CompanyType[];
  materials: string[];
  steps: string[];
  adaptation_solo: string | null;
  adaptation_friends: string | null;
  adaptation_family: string | null;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
}

export interface FilterOption<T extends string> {
  value: T;
  label: string;
  hint: string;
}
