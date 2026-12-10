import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { FavoritesContext } from '../context/favorites-context';
import { useAuth } from '../hooks/useAuth';
import { addFavorite, fetchFavoriteActivityIds, removeFavorite } from '../lib/activities';
import { describeDataError } from '../lib/errors';
import { supabase, SUPABASE_SETUP_ERROR } from '../lib/supabase';

interface FavoritesState {
  forUserId: string | null;
  ids: ReadonlySet<string>;
  loading: boolean;
  error: string | null;
}

const EMPTY_FAVORITES: ReadonlySet<string> = new Set();

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [state, setState] = useState<FavoritesState>({
    forUserId: null,
    ids: EMPTY_FAVORITES,
    loading: false,
    error: null,
  });
  const [reloadToken, setReloadToken] = useState(0);
  const mutationVersion = useRef(0);

  useEffect(() => {
    if (!supabase || !userId) {
      return;
    }

    let active = true;
    const requestVersion = mutationVersion.current;

    fetchFavoriteActivityIds(userId)
      .then((ids) => {
        if (active) {
          setState((current) => {
            if (mutationVersion.current !== requestVersion && current.forUserId === userId) {
              return { ...current, loading: false, error: null };
            }
            return {
              forUserId: userId,
              ids: new Set(ids),
              loading: false,
              error: null,
            };
          });
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          console.error('[Planeta de Planes] No se pudieron cargar los favoritos:', loadError);
          setState((current) => {
            if (mutationVersion.current !== requestVersion && current.forUserId === userId) {
              return { ...current, loading: false, error: describeDataError(loadError) };
            }
            return {
              forUserId: userId,
              ids: EMPTY_FAVORITES,
              loading: false,
              error: describeDataError(loadError),
            };
          });
        }
      });

    return () => {
      active = false;
    };
  }, [userId, reloadToken]);

  const refresh = useCallback(async () => {
    if (!supabase || !userId) {
      return;
    }
    setState((current) =>
      current.forUserId === userId ? { ...current, loading: true, error: null } : current,
    );
    setReloadToken((token) => token + 1);
  }, [userId]);

  const matchesUser = state.forUserId === userId;
  const favoriteIds = matchesUser ? state.ids : EMPTY_FAVORITES;
  const loading = Boolean(userId && supabase) && (state.loading || !matchesUser);
  const error = !supabase ? SUPABASE_SETUP_ERROR : matchesUser ? state.error : null;

  const isFavorite = useCallback(
    (activityId: string) => favoriteIds.has(activityId),
    [favoriteIds],
  );

  const toggleFavorite = useCallback(
    async (activityId: string) => {
      if (!supabase) {
        throw new Error(SUPABASE_SETUP_ERROR ?? 'Supabase no está configurado.');
      }
      if (!userId) {
        throw new Error('AUTH_REQUIRED');
      }

      const wasFavorite = favoriteIds.has(activityId);
      mutationVersion.current += 1;

      setState((current) => {
        const next = new Set(current.forUserId === userId ? current.ids : EMPTY_FAVORITES);
        if (wasFavorite) {
          next.delete(activityId);
        } else {
          next.add(activityId);
        }
        return { forUserId: userId, ids: next, loading: false, error: null };
      });

      try {
        if (wasFavorite) {
          await removeFavorite(userId, activityId);
        } else {
          await addFavorite(userId, activityId);
        }
      } catch (toggleError: unknown) {
        const code =
          toggleError && typeof toggleError === 'object'
            ? String((toggleError as { code?: unknown }).code ?? '')
            : '';

        if (!wasFavorite && (code === '23505' || code === '409')) {
          setState((current) => {
            const next = new Set(current.forUserId === userId ? current.ids : EMPTY_FAVORITES);
            next.add(activityId);
            return { forUserId: userId, ids: next, loading: false, error: null };
          });
          return;
        }

        setState((current) => {
          const next = new Set(current.forUserId === userId ? current.ids : EMPTY_FAVORITES);
          if (wasFavorite) {
            next.add(activityId);
          } else {
            next.delete(activityId);
          }
          return { ...current, ids: next };
        });
        throw new Error(describeDataError(toggleError), { cause: toggleError });
      }
    },
    [favoriteIds, userId],
  );

  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds,
        loading,
        error,
        isFavorite,
        toggleFavorite,
        refresh,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}
