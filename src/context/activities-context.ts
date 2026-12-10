import { createContext } from 'react';
import type { Activity } from '../types';

export interface ActivitiesContextValue {
  activities: Activity[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export const ActivitiesContext = createContext<ActivitiesContextValue | null>(null);
