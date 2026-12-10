import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useActivities } from '../hooks/useActivities';
import { useToast } from '../hooks/useToast';
import {
  BUDGET_LABELS,
  COMPANY_LABELS,
  COMPANY_ORDER,
  getDurationLabel,
  MOOD_CLASS,
  MOOD_LABELS,
} from '../lib/constants';
import { isSupabaseConfigured } from '../lib/supabase';
import type { Activity } from '../types';
import { FavoriteButton } from './FavoriteButton';
import { Modal } from './Modal';
import { MoodIcon } from './MoodIcon';
import { ShareButton } from './ShareButton';
import {
  ArrowRightIcon,
  ClockIcon,
  RefreshIcon,
  SparklesIcon,
  UsersIcon,
  WalletIcon,
} from './icons';

interface SurpriseLauncherProps {
  className?: string;
  label?: string;
  variant?: 'primary' | 'soft' | 'ghost';
}

export function SurpriseLauncher({
  className = '',
  label = 'Sorpréndeme',
  variant = 'primary',
}: SurpriseLauncherProps) {
  const { activities, loading, error } = useActivities();
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const [suggestion, setSuggestion] = useState<Activity | null>(null);

  const pickRandom = useCallback(
    (excludeId?: string) => {
      if (activities.length === 0) {
        return null;
      }
      const pool =
        excludeId && activities.length > 1
          ? activities.filter((activity) => activity.id !== excludeId)
          : activities;
      return pool[Math.floor(Math.random() * pool.length)];
    },
    [activities],
  );

  const launch = () => {
    if (!isSupabaseConfigured) {
      notify('Supabase todavía no está configurado. Revisa el aviso de configuración.', 'error');
      return;
    }
    if (loading) {
      notify('Estamos cargando los planes. Prueba de nuevo en un segundo.', 'info');
      return;
    }
    if (error) {
      notify(error, 'error');
      return;
    }
    if (activities.length === 0) {
      notify('Todavía no hay planes publicados. Carga las actividades iniciales en Supabase.', 'info');
      return;
    }
    const picked = pickRandom();
    if (!picked) {
      return;
    }
    setSuggestion(picked);
    setOpen(true);
  };

  const pickAnother = () => {
    const picked = pickRandom(suggestion?.id);
    if (picked) {
      setSuggestion(picked);
    }
  };

  return (
    <>
      <button
        type="button"
        className={`btn btn--${variant} ${className}`.trim()}
        onClick={launch}
        aria-haspopup="dialog"
      >
        <SparklesIcon width={19} height={19} />
        <span>{label}</span>
      </button>

      <Modal
        open={open && suggestion !== null}
        onClose={() => setOpen(false)}
        title="Una sorpresa para ti"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn--soft btn--small" onClick={pickAnother}>
              <RefreshIcon width={16} height={16} />
              Otra idea
            </button>
            {suggestion && (
              <Link
                className="btn btn--primary btn--small"
                to={`/plan/${suggestion.id}`}
                onClick={() => setOpen(false)}
              >
                Ver plan completo
                <ArrowRightIcon width={16} height={16} />
              </Link>
            )}
          </>
        }
      >
        {suggestion && (
          <div className="surprise-card" data-mood={MOOD_CLASS[suggestion.mood]}>
            <div className="surprise-card__top">
              <span className={`mood-chip mood-chip--${MOOD_CLASS[suggestion.mood]}`}>
                <MoodIcon mood={suggestion.mood} width={15} height={15} />
                {MOOD_LABELS[suggestion.mood]}
              </span>
              <div className="activity-card__actions">
                <FavoriteButton activity={suggestion} />
                <ShareButton activity={suggestion} />
              </div>
            </div>

            <p className="activity-card__category">{suggestion.category}</p>
            <h3 className="surprise-card__title">{suggestion.title}</h3>
            <p className="surprise-card__description">{suggestion.description}</p>

            <div className="surprise-card__meta">
              <span className="meta-chip">
                <ClockIcon width={15} height={15} />
                {getDurationLabel(suggestion.duration_minutes)}
              </span>
              <span className="meta-chip">
                <WalletIcon width={15} height={15} />
                {BUDGET_LABELS[suggestion.budget_level]}
              </span>
              <span className="meta-chip">
                <UsersIcon width={15} height={15} />
                {COMPANY_ORDER.filter((company) =>
                  suggestion.company_types.includes(company),
                )
                  .map((company) => COMPANY_LABELS[company])
                  .join(' · ')}
              </span>
            </div>

            <p className="surprise-card__hint">
              <SparklesIcon width={16} height={16} />
              Si no te convence, pide otra idea. El planeta tiene más de una ruta.
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}
