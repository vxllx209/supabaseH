import { useState, type MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useFavorites } from '../hooks/useFavorites';
import { useToast } from '../hooks/useToast';
import { HeartFilledIcon, HeartIcon } from './icons';
import type { Activity } from '../types';

interface FavoriteButtonProps {
  activity: Activity;
  withLabel?: boolean;
  className?: string;
}

export function FavoriteButton({ activity, withLabel = false, className = '' }: FavoriteButtonProps) {
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [pending, setPending] = useState(false);
  const favorite = isFavorite(activity.id);

  const handleClick = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!user) {
      notify('Inicia sesión para guardar tus planes favoritos.', 'info');
      const redirect = `${location.pathname}${location.search}`;
      navigate(`/entrar?redirect=${encodeURIComponent(redirect)}`);
      return;
    }

    if (pending) {
      return;
    }

    setPending(true);
    try {
      const wasFavorite = favorite;
      await toggleFavorite(activity.id);
      notify(
        wasFavorite
          ? `“${activity.title}” se quitó de tus favoritos.`
          : `“${activity.title}” se guardó en tus favoritos.`,
        wasFavorite ? 'info' : 'success',
      );
    } catch (error) {
      const message =
        error instanceof Error && error.message !== 'AUTH_REQUIRED'
          ? error.message
          : 'No pudimos actualizar tus favoritos. Inténtalo de nuevo.';
      notify(message, 'error');
    } finally {
      setPending(false);
    }
  };

  const label = favorite ? 'Quitar de favoritos' : 'Guardar en favoritos';

  return (
    <button
      type="button"
      className={`icon-button favorite-button ${favorite ? 'is-favorite' : ''} ${
        withLabel ? 'favorite-button--label' : ''
      } ${className}`.trim()}
      onClick={(event) => {
        void handleClick(event);
      }}
      aria-pressed={favorite}
      aria-label={label}
      title={label}
      aria-busy={pending}
      disabled={pending}
    >
      {pending ? (
        <span className="spinner spinner--sm" aria-hidden="true" />
      ) : favorite ? (
        <HeartFilledIcon width={withLabel ? 18 : 20} height={withLabel ? 18 : 20} />
      ) : (
        <HeartIcon width={withLabel ? 18 : 20} height={withLabel ? 18 : 20} />
      )}
      {withLabel && <span>{favorite ? 'Guardado' : 'Guardar'}</span>}
    </button>
  );
}
