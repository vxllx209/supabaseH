import { describe, expect, it } from 'vitest';
import {
  EMPTY_FILTERS,
  countActiveFilters,
  filterActivities,
  filtersFromSearchParams,
  filtersToSearchParams,
  getDurationBucket,
  hasActiveFilters,
} from './filters';
import type { Activity } from '../types';

function activity(overrides: Partial<Activity>): Activity {
  return {
    id: 'activity-1',
    title: 'Plan de prueba',
    description: 'Una descripción suficientemente larga para probar los filtros.',
    category: 'Prueba',
    mood: 'tranquilo',
    duration_minutes: 30,
    budget_level: 'gratis',
    company_types: ['solo'],
    materials: [],
    steps: [],
    adaptation_solo: null,
    adaptation_friends: null,
    adaptation_family: null,
    is_featured: false,
    is_published: true,
    created_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('getDurationBucket', () => {
  it('clasifica los límites de cada tramo', () => {
    expect(getDurationBucket(10)).toBe('10-15');
    expect(getDurationBucket(15)).toBe('10-15');
    expect(getDurationBucket(16)).toBe('30');
    expect(getDurationBucket(45)).toBe('30');
    expect(getDurationBucket(46)).toBe('60+');
    expect(getDurationBucket(120)).toBe('60+');
  });
});

describe('filterActivities', () => {
  const activities = [
    activity({ id: '1', mood: 'creativo', budget_level: 'bajo', duration_minutes: 15, company_types: ['solo'] }),
    activity({ id: '2', mood: 'social', budget_level: 'flexible', duration_minutes: 45, company_types: ['amigos', 'familia'] }),
    activity({ id: '3', mood: 'tranquilo', budget_level: 'gratis', duration_minutes: 90, company_types: ['solo', 'familia'] }),
  ];

  it('devuelve todo cuando no hay filtros', () => {
    expect(filterActivities(activities, EMPTY_FILTERS)).toHaveLength(3);
  });

  it('combina todos los filtros a la vez', () => {
    const result = filterActivities(activities, {
      mood: 'social',
      duration: '30',
      budget: 'flexible',
      company: 'amigos',
    });

    expect(result.map((item) => item.id)).toEqual(['2']);
  });

  it('exige que la compañía esté incluida en el plan', () => {
    const result = filterActivities(activities, {
      ...EMPTY_FILTERS,
      company: 'familia',
    });

    expect(result.map((item) => item.id)).toEqual(['2', '3']);
  });

  it('no muta el catálogo original', () => {
    const snapshot = [...activities];
    filterActivities(activities, { ...EMPTY_FILTERS, mood: 'creativo' });
    expect(activities).toEqual(snapshot);
  });
});

describe('URL de filtros', () => {
  it('lee solo valores válidos y descarta el resto', () => {
    const params = new URLSearchParams({
      mood: 'social',
      tiempo: '60+',
      presupuesto: 'gratis',
      compania: 'familia',
    });

    expect(filtersFromSearchParams(params)).toEqual({
      mood: 'social',
      duration: '60+',
      budget: 'gratis',
      company: 'familia',
    });

    const invalid = new URLSearchParams({
      mood: 'eufórico',
      tiempo: '5',
      presupuesto: 'millonario',
      compania: 'desconocida',
    });

    expect(filtersFromSearchParams(invalid)).toEqual(EMPTY_FILTERS);
  });

  it('serializa y recupera los filtros activos', () => {
    const filters = {
      mood: 'creativo' as const,
      duration: '10-15' as const,
      budget: 'bajo' as const,
      company: 'solo' as const,
    };

    const params = filtersToSearchParams(filters);
    expect(params.toString()).toBe(
      'mood=creativo&tiempo=10-15&presupuesto=bajo&compania=solo',
    );
    expect(filtersFromSearchParams(params)).toEqual(filters);
  });

  it('cuenta y detecta filtros activos', () => {
    expect(countActiveFilters(EMPTY_FILTERS)).toBe(0);
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(countActiveFilters({ ...EMPTY_FILTERS, mood: 'curioso', company: 'amigos' })).toBe(2);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, budget: 'gratis' })).toBe(true);
  });
});
