import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ActivityCard, ActivityCardSkeleton } from '../components/ActivityCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { FilterBar } from '../components/FilterBar';
import { SurpriseLauncher } from '../components/SurpriseLauncher';
import { ArrowRightIcon, CloseIcon, CompassIcon, SparklesIcon } from '../components/icons';
import { useActivities } from '../hooks/useActivities';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  BUDGET_OPTIONS,
  COMPANY_OPTIONS,
  DURATION_OPTIONS,
  MOOD_OPTIONS,
} from '../lib/constants';
import {
  countActiveFilters,
  filterActivities,
  filtersFromSearchParams,
  filtersToSearchParams,
} from '../lib/filters';
import { isSupabaseConfigured } from '../lib/supabase';
import type { ActivityFilters } from '../types';

export function ExplorePage() {
  usePageTitle('Explorar planes');
  const { activities, loading, error, refresh } = useActivities();
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => filtersFromSearchParams(searchParams), [searchParams]);
  const results = useMemo(() => filterActivities(activities, filters), [activities, filters]);
  const activeCount = countActiveFilters(filters);

  const applyFilters = (next: ActivityFilters) => {
    setSearchParams(filtersToSearchParams(next), { replace: true });
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const activeChips: Array<{ key: keyof ActivityFilters; group: string; label: string }> = [];
  if (filters.mood) {
    activeChips.push({
      key: 'mood',
      group: 'Ánimo',
      label: MOOD_OPTIONS.find((option) => option.value === filters.mood)?.label ?? filters.mood,
    });
  }
  if (filters.duration) {
    activeChips.push({
      key: 'duration',
      group: 'Tiempo',
      label:
        DURATION_OPTIONS.find((option) => option.value === filters.duration)?.label ??
        filters.duration,
    });
  }
  if (filters.budget) {
    activeChips.push({
      key: 'budget',
      group: 'Presupuesto',
      label:
        BUDGET_OPTIONS.find((option) => option.value === filters.budget)?.label ?? filters.budget,
    });
  }
  if (filters.company) {
    activeChips.push({
      key: 'company',
      group: 'Compañía',
      label:
        COMPANY_OPTIONS.find((option) => option.value === filters.company)?.label ??
        filters.company,
    });
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <span className="eyebrow">
            <CompassIcon width={14} height={14} />
            Explorador de planes
          </span>
          <h1>Explora planes a tu medida</h1>
          <p>
            Mezcla los filtros hasta encontrar algo que te apetezca de verdad. Los ánimos, el
            tiempo y la compañía se pueden combinar.
          </p>
        </div>
        <SurpriseLauncher variant="soft" />
      </div>

      <FilterBar filters={filters} onChange={applyFilters} />

      <section className="results" aria-labelledby="results-title">
        <div className="results__toolbar">
          <div>
            <h2 id="results-title" className="results__title">
              {loading
                ? 'Buscando planes…'
                : `${results.length} ${results.length === 1 ? 'plan encontrado' : 'planes encontrados'}`}
            </h2>
            <p className="results__subtitle">
              {loading
                ? 'Estamos revisando todas las ideas del planeta.'
                : activeCount > 0
                  ? `Filtros activos: ${activeCount}. Puedes quitar cualquiera para ampliar la búsqueda.`
                  : 'Estás viendo todos los planes publicados.'}
            </p>
          </div>
          {activeCount > 0 && !loading && (
            <button type="button" className="btn btn--small btn--ghost" onClick={clearFilters}>
              <CloseIcon width={15} height={15} />
              Limpiar filtros
            </button>
          )}
        </div>

        {activeChips.length > 0 && !loading && (
          <div className="active-filters" aria-label="Filtros aplicados">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                className="active-filter"
                onClick={() => applyFilters({ ...filters, [chip.key]: null })}
                aria-label={`Quitar filtro ${chip.group}: ${chip.label}`}
              >
                <span>{chip.group}:</span> {chip.label}
                <CloseIcon width={13} height={13} />
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="activity-grid" aria-label="Cargando resultados">
            {Array.from({ length: 6 }, (_, index) => (
              <ActivityCardSkeleton key={index} />
            ))}
          </div>
        )}

        {!loading && error && (
          <ErrorBanner
            title="No pudimos cargar los planes"
            message={error}
            onRetry={() => {
              void refresh();
            }}
          />
        )}

        {!loading && !error && activities.length === 0 && (
          <EmptyState
            title="El catálogo está en órbita"
            description={
              isSupabaseConfigured
                ? 'Todavía no hay actividades publicadas. Ejecuta supabase/seed.sql en el SQL Editor de Supabase y vuelve a intentarlo.'
                : 'Conecta Supabase para cargar el catálogo de actividades. Revisa el aviso superior para ver los pasos.'
            }
          >
            <button
              type="button"
              className="btn btn--soft"
              onClick={() => {
                void refresh();
              }}
            >
              Volver a comprobar
            </button>
            <Link to="/" className="btn btn--ghost">
              Ir al inicio
            </Link>
          </EmptyState>
        )}

        {!loading && !error && activities.length > 0 && results.length === 0 && (
          <EmptyState
            title="No encontramos planes con esos filtros"
            description="El planeta es grande, pero esta combinación no tiene resultados. Prueba quitar un filtro o cambiar el ánimo para descubrir otros planes."
          >
            <button type="button" className="btn btn--primary" onClick={clearFilters}>
              <SparklesIcon width={17} height={17} />
              Cambiar los filtros
            </button>
            <SurpriseLauncher variant="soft" label="Sorpréndeme igual" />
          </EmptyState>
        )}

        {!loading && !error && results.length > 0 && (
          <div className="activity-grid">
            {results.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
        )}
      </section>

      {!loading && !error && results.length > 0 && (
        <div className="results-footer">
          <p>¿Nada te convence del todo?</p>
          <Link to="/" className="text-link">
            Volver al inicio y ajustar el ánimo
            <ArrowRightIcon width={16} height={16} />
          </Link>
        </div>
      )}

      <span className="visually-hidden">
        {activeChips.length === 0 ? 'Sin filtros activos' : `${activeChips.length} filtros activos`}
      </span>
    </div>
  );
}
