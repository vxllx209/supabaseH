import {
  BUDGET_OPTIONS,
  COMPANY_OPTIONS,
  DURATION_OPTIONS,
  MOOD_OPTIONS,
} from './constants';
import type {
  Activity,
  ActivityFilters,
  BudgetLevel,
  CompanyType,
  DurationBucket,
  Mood,
} from '../types';

export const EMPTY_FILTERS: ActivityFilters = {
  mood: null,
  duration: null,
  budget: null,
  company: null,
};

export function getDurationBucket(minutes: number): DurationBucket {
  if (minutes <= 15) {
    return '10-15';
  }
  if (minutes <= 45) {
    return '30';
  }
  return '60+';
}

export function filterActivities(
  activities: readonly Activity[],
  filters: ActivityFilters,
): Activity[] {
  return activities.filter((activity) => {
    if (filters.mood && activity.mood !== filters.mood) {
      return false;
    }
    if (filters.budget && activity.budget_level !== filters.budget) {
      return false;
    }
    if (filters.company && !activity.company_types.includes(filters.company)) {
      return false;
    }
    if (filters.duration && getDurationBucket(activity.duration_minutes) !== filters.duration) {
      return false;
    }
    return true;
  });
}

export function countActiveFilters(filters: ActivityFilters): number {
  return [filters.mood, filters.duration, filters.budget, filters.company].filter(Boolean).length;
}

function parseOption<T extends string>(
  raw: string | null,
  options: readonly { value: T }[],
): T | null {
  if (!raw) {
    return null;
  }
  return options.some((option) => option.value === raw) ? (raw as T) : null;
}

export function filtersFromSearchParams(params: URLSearchParams): ActivityFilters {
  return {
    mood: parseOption<Mood>(params.get('mood'), MOOD_OPTIONS),
    duration: parseOption<DurationBucket>(params.get('tiempo'), DURATION_OPTIONS),
    budget: parseOption<BudgetLevel>(params.get('presupuesto'), BUDGET_OPTIONS),
    company: parseOption<CompanyType>(params.get('compania'), COMPANY_OPTIONS),
  };
}

export function filtersToSearchParams(filters: ActivityFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.mood) {
    params.set('mood', filters.mood);
  }
  if (filters.duration) {
    params.set('tiempo', filters.duration);
  }
  if (filters.budget) {
    params.set('presupuesto', filters.budget);
  }
  if (filters.company) {
    params.set('compania', filters.company);
  }
  return params;
}

export function hasActiveFilters(filters: ActivityFilters): boolean {
  return countActiveFilters(filters) > 0;
}
