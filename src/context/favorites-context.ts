import { createContext } from 'react';

export interface FavoritesContextValue {
  favoriteIds: ReadonlySet<string>;
  loading: boolean;
  error: string | null;
  isFavorite: (activityId: string) => boolean;
  toggleFavorite: (activityId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

export const FavoritesContext = createContext<FavoritesContextValue | null>(null);
