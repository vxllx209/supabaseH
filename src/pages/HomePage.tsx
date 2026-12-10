import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ActivityCard, ActivityCardSkeleton } from '../components/ActivityCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { FilterBar } from '../components/FilterBar';
import { SurpriseLauncher } from '../components/SurpriseLauncher';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  CompassIcon,
  HeartIcon,
  SparklesIcon,
  StarIcon,
  SlidersIcon,
  UsersIcon,
  WalletIcon,
} from '../components/icons';
import { useActivities } from '../hooks/useActivities';
import { usePageTitle } from '../hooks/usePageTitle';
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

  const goToExplore = () => {
    const params = filtersToSearchParams(filters);
    const query = params.toString();
    navigate(query ? `/explorar?${query}` : '/explorar');
  };

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__content">
          <span className="eyebrow">
            <SparklesIcon width={15} height={15} />
            Ideas para tu tiempo libre
          </span>
          <h1 id="hero-title" className="hero__title">
            Tu próximo plan <span className="gradient-text">empieza aquí</span>
          </h1>
          <p className="hero__subtitle">
            Dinos cuánto tiempo tienes y qué te apetece. Nosotros ponemos las ideas.
          </p>
          <div className="hero__actions">
            <SurpriseLauncher className="btn--large" />
            <a href="#explorador" className="btn btn--soft btn--large">
              <CompassIcon width={19} height={19} />
              Encuentra un plan
            </a>
          </div>
          <ul className="hero__perks" aria-label="Ventajas de Planeta de Planes">
            <li>
              <CheckCircleIcon width={17} height={17} />
              Sin registro para explorar
            </li>
            <li>
              <HeartIcon width={17} height={17} />
              Guarda tus favoritos
            </li>
            <li>
              <SparklesIcon width={17} height={17} />
              {activities.length > 0
                ? `${activities.length} planes para probar`
                : 'Planes para todos los ánimos'}
            </li>
          </ul>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div className="hero-planet">
            <span className="hero-planet__glow" />
            <span className="hero-planet__ring hero-planet__ring--back" />
            <span className="hero-planet__body">
              <span className="hero-planet__shine" />
              <span className="hero-planet__spot hero-planet__spot--one" />
              <span className="hero-planet__spot hero-planet__spot--two" />
            </span>
            <span className="hero-planet__ring hero-planet__ring--front" />
            <span className="hero-orbit hero-orbit--one" />
            <span className="hero-orbit hero-orbit--two" />
            <span className="hero-star hero-star--one" />
            <span className="hero-star hero-star--two" />
            <span className="hero-star hero-star--three" />
          </div>

          <div className="floating-card floating-card--mood">
            <span className="floating-card__icon floating-card__icon--violet">
              <SparklesIcon width={18} height={18} />
            </span>
            <span>
              <small>Hoy me apetece</small>
              <strong>crear algo</strong>
            </span>
          </div>
          <div className="floating-card floating-card--time">
            <span className="floating-card__icon floating-card__icon--turquoise">
              <ClockIcon width={18} height={18} />
            </span>
            <span>
              <small>Tengo</small>
              <strong>15 minutos</strong>
            </span>
          </div>
          <div className="floating-card floating-card--budget">
            <span className="floating-card__icon floating-card__icon--yellow">
              <WalletIcon width={18} height={18} />
            </span>
            <span>
              <small>Presupuesto</small>
              <strong>Gratis</strong>
            </span>
          </div>
          <div className="floating-card floating-card--company">
            <span className="floating-card__icon floating-card__icon--coral">
              <UsersIcon width={18} height={18} />
            </span>
            <span>
              <small>Plan con</small>
              <strong>amigos</strong>
            </span>
          </div>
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
                  ? 'Buscando planes para ti…'
                  : error
                    ? 'El catálogo no está disponible ahora mismo.'
                    : previewCount === 1
                      ? '1 plan encaja con lo que buscas.'
                      : `${previewCount} planes encajan con lo que buscas.`}
              </p>
              <button type="button" className="btn btn--primary" onClick={goToExplore}>
                Ver mis planes
                <ArrowRightIcon width={18} height={18} />
              </button>
            </div>
          }
        />
      </section>

      <section className="section" aria-labelledby="popular-title">
        <div className="section-header">
          <div>
            <span className="eyebrow">
              <StarIcon width={14} height={14} />
              Ideas populares
            </span>
            <h2 id="popular-title">Planes que están dando vueltas</h2>
            <p>Los favoritos de la comunidad para empezar sin pensarlo demasiado.</p>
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
            title="Todavía no hay planes publicados"
            description="El catálogo está vacío. Ejecuta supabase/seed.sql en tu proyecto de Supabase para cargar las actividades iniciales."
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

      <section className="section" aria-labelledby="how-title">
        <div className="section-header section-header--center">
          <div>
            <span className="eyebrow">
              <CompassIcon width={14} height={14} />
              Así de fácil
            </span>
            <h2 id="how-title">Del aburrimiento a un buen plan en tres pasos</h2>
          </div>
        </div>

        <div className="how-grid">
          <article className="how-card">
            <span className="how-card__icon how-card__icon--violet">
              <SparklesIcon width={22} height={22} />
            </span>
            <h3>Elige cómo te sientes</h3>
            <p>Creativo, tranquilo, con energía, social o curioso. Empieza por tu ánimo.</p>
          </article>
          <article className="how-card">
            <span className="how-card__icon how-card__icon--turquoise">
              <SlidersIcon width={22} height={22} />
            </span>
            <h3>Ajusta el momento</h3>
            <p>Filtra por tiempo, presupuesto y compañía para encontrar algo que encaje de verdad.</p>
          </article>
          <article className="how-card">
            <span className="how-card__icon how-card__icon--coral">
              <HeartIcon width={22} height={22} />
            </span>
            <h3>Guarda y repite</h3>
            <p>Crea tu cuenta para guardar favoritos y volver a ellos cuando quieras.</p>
          </article>
        </div>
      </section>

      <section className="cta-banner" aria-labelledby="cta-title">
        <div className="cta-banner__content">
          <span className="eyebrow">
            <SparklesIcon width={14} height={14} />
            Sin planes, sin problema
          </span>
          <h2 id="cta-title">¿Dejamos que el planeta elija por ti?</h2>
          <p>
            Un clic y tendrás una idea lista para empezar. Si no te convence, hay muchas órbitas
            más.
          </p>
        </div>
        <div className="cta-banner__actions">
          <SurpriseLauncher />
          <Link to="/explorar" className="btn btn--ghost">
            Explorar a mi manera
            <ArrowRightIcon width={17} height={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
