import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ActivityCard, ActivityCardSkeleton } from '../components/ActivityCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { FilterBar } from '../components/FilterBar';
import { MoodIcon } from '../components/MoodIcon';
import { SurpriseLauncher } from '../components/SurpriseLauncher';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  CompassIcon,
  HeartIcon,
  UsersIcon,
  WalletIcon,
} from '../components/icons';
import { useActivities } from '../hooks/useActivities';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  BUDGET_LABELS,
  COMPANY_LABELS,
  COMPANY_ORDER,
  getDurationLabel,
  MOOD_CLASS,
  MOOD_LABELS,
} from '../lib/constants';
import { EMPTY_FILTERS, filterActivities, filtersToSearchParams } from '../lib/filters';
import type { ActivityFilters } from '../types';

export function HomePage() {
  usePageTitle();
  const { activities, loading, error, refresh } = useActivities();
  const [filters, setFilters] = useState<ActivityFilters>(EMPTY_FILTERS);
  const navigate = useNavigate();

  const previewCount = useMemo(
    () => filterActivities(activities, filters).length,
    [activities, filters],
  );

  const popular = useMemo(() => {
    const featured = activities.filter((activity) => activity.is_featured);
    const others = activities.filter((activity) => !activity.is_featured);
    return [...featured, ...others].slice(0, 6);
  }, [activities]);

  const spotlight = useMemo(() => {
    if (activities.length === 0) {
      return null;
    }
    return activities.find((activity) => activity.is_featured) ?? activities[0];
  }, [activities]);

  const spotlightCompany = spotlight
    ? COMPANY_ORDER.filter((company) => spotlight.company_types.includes(company))
        .map((company) => COMPANY_LABELS[company])
        .join(' · ')
    : '';

  const goToExplore = () => {
    const params = filtersToSearchParams(filters);
    const query = params.toString();
    navigate(query ? `/explorar?${query}` : '/explorar');
  };

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__content">
          <p className="hero__kicker">Para cuando hay tiempo y no hay plan.</p>
          <h1 id="hero-title" className="hero__title">
            Quieres hacer algo.
            <br />
            No sabes qué.
          </h1>
          <p className="hero__subtitle">
            Dinos cuánto tiempo tienes, con quién vas y cuánto quieres gastar. Te damos ideas que
            puedes hacer hoy, sin abrir veinte pestañas.
          </p>
          <div className="hero__actions">
            <SurpriseLauncher className="btn--large" label="Dame una idea" />
            <a href="#explorador" className="btn btn--soft btn--large">
              <CompassIcon width={19} height={19} />
              Explorar planes
            </a>
          </div>
          <ul className="hero__perks" aria-label="Ventajas de Planeta de Planes">
            <li>
              <CheckCircleIcon width={17} height={17} />
              Sin cuenta para mirar
            </li>
            <li>
              <HeartIcon width={17} height={17} />
              Guarda los que te gusten
            </li>
            <li>
              <UsersIcon width={17} height={17} />
              Para ti, con amigos o en familia
            </li>
          </ul>
        </div>

        <div className="hero__visual">
          <article className="pick-card">
            <div className="pick-card__top">
              <span className="pick-card__label">Un plan que nos gusta</span>
              <span className="pick-card__note">por si no sabes por dónde empezar</span>
            </div>

            {loading && (
              <>
                <h2 className="pick-card__title">Buscando una idea…</h2>
                <p className="pick-card__description">Un segundo, que miramos qué hay hoy.</p>
              </>
            )}

            {!loading && spotlight && (
              <>
                <span className={`mood-chip mood-chip--${MOOD_CLASS[spotlight.mood]}`}>
                  <MoodIcon mood={spotlight.mood} width={15} height={15} />
                  {MOOD_LABELS[spotlight.mood]}
                </span>
                <h2 className="pick-card__title">
                  <Link to={`/plan/${spotlight.id}`}>{spotlight.title}</Link>
                </h2>
                <p className="pick-card__description">{spotlight.description}</p>
                <div className="pick-card__meta">
                  <span>
                    <ClockIcon width={15} height={15} />
                    {getDurationLabel(spotlight.duration_minutes)}
                  </span>
                  <span>
                    <WalletIcon width={15} height={15} />
                    {BUDGET_LABELS[spotlight.budget_level]}
                  </span>
                  <span>
                    <UsersIcon width={15} height={15} />
                    {spotlightCompany}
                  </span>
                </div>
                <Link className="pick-card__cta" to={`/plan/${spotlight.id}`}>
                  Ver el plan
                  <ArrowRightIcon width={17} height={17} />
                </Link>
              </>
            )}

            {!loading && !spotlight && (
              <>
                <h2 className="pick-card__title">Aquí irá un plan</h2>
                <p className="pick-card__description">
                  En cuanto haya ideas publicadas, te enseñamos una por aquí. Mientras tanto, puedes
                  explorar el resto.
                </p>
                <Link className="pick-card__cta" to="/explorar">
                  Ir a explorar
                  <ArrowRightIcon width={17} height={17} />
                </Link>
              </>
            )}
          </article>
          <p className="hero__visual-note">No hace falta registrarse para verlo.</p>
        </div>
      </section>

      <section className="section section--explorer" id="explorador" aria-label="Explorador de planes">
        <FilterBar
          filters={filters}
          onChange={setFilters}
          footer={
            <div className="filter-footer">
              <p className="filter-footer__count" aria-live="polite">
                {loading
                  ? 'Buscando ideas para ti…'
                  : error
                    ? 'Ahora mismo no podemos cargar los planes.'
                    : previewCount === 1
                      ? '1 plan encaja con lo que buscas.'
                      : `${previewCount} planes encajan con lo que buscas.`}
              </p>
              <button type="button" className="btn btn--primary" onClick={goToExplore}>
                Ver estos planes
                <ArrowRightIcon width={18} height={18} />
              </button>
            </div>
          }
        />
      </section>

      <section className="section" aria-labelledby="popular-title">
        <div className="section-header">
          <div>
            <h2 id="popular-title">Lo que más se guarda</h2>
            <p>
              Una muestra de lo que la gente está apuntando para repetir. Si no te encaja, cambia
              los filtros de arriba.
            </p>
          </div>
          <Link to="/explorar" className="text-link">
            Ver todos los planes
            <ArrowRightIcon width={16} height={16} />
          </Link>
        </div>

        {loading && (
          <div className="activity-grid" aria-label="Cargando planes populares">
            {Array.from({ length: 3 }, (_, index) => (
              <ActivityCardSkeleton key={index} />
            ))}
          </div>
        )}

        {!loading && error && (
          <ErrorBanner
            title="No pudimos cargar los planes populares"
            message={error}
            onRetry={() => {
              void refresh();
            }}
          />
        )}

        {!loading && !error && popular.length === 0 && (
          <EmptyState
            title="Aún no hay planes publicados"
            description="Vuelve en un rato o explora otras ideas. En cuanto haya planes, aparecerán aquí."
          >
            <Link to="/explorar" className="btn btn--soft">
              Ir a explorar
            </Link>
          </EmptyState>
        )}

        {!loading && !error && popular.length > 0 && (
          <div className="activity-grid">
            {popular.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
