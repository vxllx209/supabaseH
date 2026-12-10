import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ActivityCard, ActivityCardSkeleton } from '../components/ActivityCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { SurpriseLauncher } from '../components/SurpriseLauncher';
import {
  ArrowRightIcon,
  CompassIcon,
  HeartFilledIcon,
  SparklesIcon,
} from '../components/icons';
import { useActivities } from '../hooks/useActivities';
import { useAuth } from '../hooks/useAuth';
import { useFavorites } from '../hooks/useFavorites';
import { usePageTitle } from '../hooks/usePageTitle';
import type { Activity } from '../types';

export function FavoritesPage() {
  usePageTitle('Mis favoritos');
  const { displayName } = useAuth();
  const {
    favoriteIds,
    loading: favoritesLoading,
    error: favoritesError,
    refresh: refreshFavorites,
  } = useFavorites();
  const {
    activities,
    loading: activitiesLoading,
    error: activitiesError,
    refresh: refreshActivities,
  } = useActivities();

  const loading = favoritesLoading || activitiesLoading;
  const error = favoritesError ?? activitiesError;

  const favoriteActivities = useMemo(() => {
    const byId = new Map(activities.map((activity) => [activity.id, activity]));
    return Array.from(favoriteIds)
      .map((id) => byId.get(id))
      .filter((activity): activity is Activity => Boolean(activity));
  }, [activities, favoriteIds]);

  const retry = () => {
    void refreshFavorites();
    void refreshActivities();
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <span className="eyebrow">
            <HeartFilledIcon width={14} height={14} />
            Tu colección
          </span>
          <h1>{displayName ? `Los favoritos de ${displayName}` : 'Tus favoritos'}</h1>
          <p>
            Aquí viven los planes que guardaste. Están en tu cuenta, así que los encontrarás de
            nuevo cuando vuelvas a iniciar sesión.
          </p>
        </div>
        {favoriteActivities.length > 0 && (
          <div className="page-header__actions">
            <SurpriseLauncher variant="soft" />
            <Link to="/explorar" className="btn btn--ghost">
              <CompassIcon width={17} height={17} />
              Explorar más
            </Link>
          </div>
        )}
      </div>

      {loading && (
        <div className="activity-grid" aria-label="Cargando tus favoritos">
          {Array.from({ length: 3 }, (_, index) => (
            <ActivityCardSkeleton key={index} />
          ))}
        </div>
      )}

      {!loading && error && (
        <ErrorBanner
          title="No pudimos cargar tus favoritos"
          message={error}
          onRetry={retry}
        />
      )}

      {!loading && !error && favoriteActivities.length === 0 && (
        <EmptyState
          title="Tu colección está esperando su primer plan"
          description="Explora el planeta y pulsa el corazón de los planes que te llamen la atención. Los guardaremos aquí para tu próxima dosis de inspiración."
        >
          <Link to="/explorar" className="btn btn--primary">
            <SparklesIcon width={17} height={17} />
            Explorar planes
          </Link>
          <SurpriseLauncher variant="soft" label="Sorpréndeme" />
        </EmptyState>
      )}

      {!loading && !error && favoriteActivities.length > 0 && (
        <>
          <div className="results__toolbar">
            <div>
              <h2 className="results__title">
                {favoriteActivities.length}{' '}
                {favoriteActivities.length === 1 ? 'plan guardado' : 'planes guardados'}
              </h2>
              <p className="results__subtitle">
                Puedes quitar cualquiera con el corazón; se eliminará de tu cuenta.
              </p>
            </div>
            <Link to="/explorar" className="text-link">
              Añadir más planes
              <ArrowRightIcon width={16} height={16} />
            </Link>
          </div>

          <div className="activity-grid">
            {favoriteActivities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
