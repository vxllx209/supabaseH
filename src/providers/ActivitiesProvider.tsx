import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ActivitiesContext } from '../context/activities-context';
import { fetchPublishedActivities } from '../lib/activities';
import { describeDataError } from '../lib/errors';
import { isSupabaseConfigured, supabase, SUPABASE_SETUP_ERROR } from '../lib/supabase';
import type { Activity } from '../types';

interface ActivitiesState {
  activities: Activity[];
  loading: boolean;
  error: string | null;
}

export function ActivitiesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ActivitiesState>(() => ({
    activities: [],
    loading: isSupabaseConfigured,
    error: isSupabaseConfigured ? null : SUPABASE_SETUP_ERROR,
  }));

  const refresh = useCallback(async () => {
    if (!supabase) {
      setState({
        activities: [],
        loading: false,
        error: SUPABASE_SETUP_ERROR ?? 'Supabase no está configurado.',
      });
      return;
    }

    setState((current) => ({ ...current, loading: true, error: null }));

    try {
      const activities = await fetchPublishedActivities();
      setState({ activities, loading: false, error: null });
    } catch (error) {
      setState({
        activities: [],
        loading: false,
        error: describeDataError(error),
      });
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let active = true;

    fetchPublishedActivities()
      .then((activities) => {
        if (active) {
          setState({ activities, loading: false, error: null });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            activities: [],
            loading: false,
            error: describeDataError(error),
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <ActivitiesContext.Provider
      value={{
        activities: state.activities,
        loading: state.loading,
        error: state.error,
        refresh,
      }}
    >
      {children}
    </ActivitiesContext.Provider>
  );
}
