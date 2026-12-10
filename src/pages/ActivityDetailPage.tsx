import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ActivityCard } from '../components/ActivityCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { FavoriteButton } from '../components/FavoriteButton';
import { PageLoader } from '../components/Spinner';
import { SurpriseLauncher } from '../components/SurpriseLauncher';
import { ShareButton } from '../components/ShareButton';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  CompassIcon,
  HomeIcon,
  ListIcon,
  PlayIcon,
  SparklesIcon,
  StarIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
} from '../components/icons';
import {
  BUDGET_HINTS,
  BUDGET_LABELS,
  COMPANY_ADAPTATION_LABELS,
  COMPANY_LABELS,
  COMPANY_ORDER,
  getDurationLabel,
  MOOD_CLASS,
  MOOD_LABELS,
} from '../lib/constants';
import { useActivities } from '../hooks/useActivities';
import { usePageTitle } from '../hooks/usePageTitle';
import type { CompanyType } from '../types';

const COMPANY_ICONS = {
  solo: UserIcon,
  amigos: UsersIcon,
  familia: HomeIcon,
} as const;

export function ActivityDetailPage() {
  const { activityId } = useParams<{ activityId: string }>();
  const { activities, loading, error, refresh } = useActivities();

  const activity = useMemo(
    () => activities.find((item) => item.id === activityId),
    [activities, activityId],
  );
  usePageTitle(activity?.title ?? (loading ? 'Cargando plan' : 'Plan no encontrado'));

  const related = useMemo(() => {
    if (!activity) {
      return [];
    }
    return activities
      .filter(
        (item) =>
          item.id !== activity.id &&
          (item.mood === activity.mood || item.category === activity.category),
      )
      .slice(0, 3);
  }, [activities, activity]);

  if (loading) {
    return <PageLoader label="Cargando tu plan…" />;
  }

  if (error) {
    return (
      <div className="page page--narrow">
        <ErrorBanner
          title="No pudimos cargar este plan"
          message={error}
          onRetry={() => {
            void refresh();
          }}
        />
        <Link to="/explorar" className="text-link">
          <ArrowLeftIcon width={16} height={16} />
          Volver a explorar
        </Link>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="page page--narrow">
        <EmptyState
          title="Este plan no está en el mapa"
          description="Puede que el enlace ya no exista o que la actividad ya no esté publicada. Vuelve a explorar para encontrar otra idea."
        >
          <Link to="/explorar" className="btn btn--primary">
            <CompassIcon width={18} height={18} />
            Explorar planes
          </Link>
          <Link to="/" className="btn btn--ghost">
            Volver al inicio
          </Link>
        </EmptyState>
      </div>
    );
  }

  const moodClass = MOOD_CLASS[activity.mood];
  const companies = COMPANY_ORDER.filter((company) => activity.company_types.includes(company));
  const adaptations: Record<CompanyType, string | null> = {
    solo: activity.adaptation_solo,
    amigos: activity.adaptation_friends,
    familia: activity.adaptation_family,
  };

  return (
    <div className="page page--detail">
      <Link to="/explorar" className="back-link">
        <ArrowLeftIcon width={16} height={16} />
        Volver a explorar
      </Link>

      <article className="detail">
        <header className="detail__hero">
          <div className="detail__main">
            <div className="detail__badges">
              <span className={`mood-chip mood-chip--${moodClass}`}>
                {MOOD_LABELS[activity.mood]}
              </span>
              <span className="category-chip">{activity.category}</span>
              {activity.is_featured && (
                <span className="featured-chip">
                  <StarIcon width={13} height={13} />
                  Popular
                </span>
              )}
            </div>
            <h1>{activity.title}</h1>
            <p className="detail__description">{activity.description}</p>

            <div className="detail__actions">
              <FavoriteButton activity={activity} withLabel />
              <ShareButton activity={activity} withLabel />
            </div>
          </div>

          <aside className="detail__side" aria-label="Resumen del plan">
            <div className="detail__planet" aria-hidden="true">
              <span className="detail__planet-body" />
              <span className="detail__planet-ring" />
            </div>
            <div className="detail__meta-list">
              <div className="detail-meta">
                <span className="detail-meta__icon detail-meta__icon--turquoise">
                  <ClockIcon />
                </span>
                <div>
                  <span>Tiempo aproximado</span>
                  <strong>{getDurationLabel(activity.duration_minutes)}</strong>
                </div>
              </div>
              <div className="detail-meta">
                <span className="detail-meta__icon detail-meta__icon--yellow">
                  <WalletIcon />
                </span>
                <div>
                  <span>Presupuesto</span>
                  <strong>{BUDGET_LABELS[activity.budget_level]}</strong>
                  <small>{BUDGET_HINTS[activity.budget_level]}</small>
                </div>
              </div>
              <div className="detail-meta">
                <span className="detail-meta__icon detail-meta__icon--coral">
                  <UsersIcon />
                </span>
                <div>
                  <span>Ideal para</span>
                  <strong>
                    {companies.length > 0
                      ? companies.map((company) => COMPANY_LABELS[company]).join(' · ')
                      : 'Cualquier compañía'}
                  </strong>
                </div>
              </div>
            </div>
          </aside>
        </header>

        <div className="detail__grid">
          <section className="detail-panel" aria-labelledby="materials-title">
            <header className="detail-panel__header">
              <span className="detail-panel__icon detail-panel__icon--violet">
                <ListIcon />
              </span>
              <div>
                <h2 id="materials-title">Lo que necesitas</h2>
                <p>Materiales sencillos, casi todo lo que ya tienes en casa.</p>
              </div>
            </header>
            {activity.materials.length > 0 ? (
              <ul className="check-list">
                {activity.materials.map((material) => (
                  <li key={material}>
                    <span className="check-list__icon" aria-hidden="true">
                      <CheckIcon width={14} height={14} />
                    </span>
                    {material}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="detail-panel__empty">Solo necesitas ganas de empezar.</p>
            )}
          </section>

          <section className="detail-panel detail-panel--steps" aria-labelledby="steps-title">
            <header className="detail-panel__header">
              <span className="detail-panel__icon detail-panel__icon--turquoise">
                <PlayIcon />
              </span>
              <div>
                <h2 id="steps-title">Paso a paso</h2>
                <p>Sigue las indicaciones a tu ritmo y adáptalas a lo que tengas.</p>
              </div>
            </header>
            {activity.steps.length > 0 ? (
              <ol className="steps-list">
                {activity.steps.map((step, index) => (
                  <li key={`${index}-${step}`}>
                    <span className="steps-list__number" aria-hidden="true">
                      {index + 1}
                    </span>
                    <p>{step}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="detail-panel__empty">
                Usa la descripción como guía y arma tus propios pasos.
              </p>
            )}
          </section>
        </div>

        <section className="adapt-section" aria-labelledby="adapt-title">
          <div className="section-header">
            <div>
              <span className="eyebrow">
                <SparklesIcon width={14} height={14} />
                Hazlo tuyo
              </span>
              <h2 id="adapt-title">Adáptalo a tu compañía</h2>
              <p>La misma idea funciona diferente según con quién estés. Elige tu versión.</p>
            </div>
          </div>

          <div className="adapt-grid">
            {COMPANY_ORDER.map((company) => {
              const Icon = COMPANY_ICONS[company];
              const recommended = activity.company_types.includes(company);
              return (
                <article
                  key={company}
                  className={`adapt-card ${recommended ? 'is-recommended' : ''}`}
                >
                  <div className="adapt-card__top">
                    <span className={`adapt-card__icon adapt-card__icon--${company}`}>
                      <Icon />
                    </span>
                    <div>
                      <h3>{COMPANY_ADAPTATION_LABELS[company]}</h3>
                      {recommended && <span className="adapt-card__tag">Recomendado</span>}
                    </div>
                  </div>
                  <p>
                    {adaptations[company] ??
                      'Ajusta el ritmo y los materiales a tu situación. La idea principal se mantiene.'}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="detail-bottom" aria-labelledby="detail-bottom-title">
          <div>
            <h2 id="detail-bottom-title">¿Te quedaste con ganas de más?</h2>
            <p>Deja que el planeta elija otra idea o vuelve al explorador para ajustar tus filtros.</p>
          </div>
          <div className="detail-bottom__actions">
            <SurpriseLauncher variant="soft" />
            <Link to="/explorar" className="btn btn--ghost">
              Ver más planes
              <ArrowRightIcon width={16} height={16} />
            </Link>
          </div>
        </section>

        {related.length > 0 && (
          <section className="section section--related" aria-labelledby="related-title">
            <div className="section-header">
              <div>
                <span className="eyebrow">
                  <CompassIcon width={14} height={14} />
                  Sigue explorando
                </span>
                <h2 id="related-title">Planes con una vibra parecida</h2>
              </div>
            </div>
            <div className="activity-grid">
              {related.map((item) => (
                <ActivityCard key={item.id} activity={item} />
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
