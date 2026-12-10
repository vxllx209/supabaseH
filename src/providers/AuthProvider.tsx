import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AuthContext } from '../context/auth-context';
import { supabase, isSupabaseConfigured, supabaseConfigError } from '../lib/supabase';
import { describeAuthError } from '../lib/errors';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) {
          return;
        }
        if (error) {
          console.error('[Planeta de Planes] No se pudo recuperar la sesión:', error);
          setSession(null);
        } else {
          setSession(data.session);
        }
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (!active) {
          return;
        }
        console.error('[Planeta de Planes] No se pudo recuperar la sesión:', error);
        setSession(null);
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return { error: supabaseConfigError ?? 'Supabase no está configurado.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? describeAuthError(error) : null };
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, displayName?: string) => {
      if (!supabase) {
        return {
          error: supabaseConfigError ?? 'Supabase no está configurado.',
          needsConfirmation: false,
        };
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: displayName?.trim()
          ? { data: { display_name: displayName.trim() } }
          : undefined,
      });

      return {
        error: error ? describeAuthError(error) : null,
        needsConfirmation: !error && !data.session,
      };
    },
    [],
  );

  const signOut = useCallback(async () => {
    if (!supabase) {
      return { error: supabaseConfigError ?? 'Supabase no está configurado.' };
    }
    const { error } = await supabase.auth.signOut();
    return { error: error ? describeAuthError(error) : null };
  }, []);

  const user = session?.user ?? null;
  const displayName = useMemo(() => {
    const metadata = user?.user_metadata as Record<string, unknown> | undefined;
    const storedName = typeof metadata?.display_name === 'string' ? metadata.display_name.trim() : '';
    if (storedName) {
      return storedName;
    }
    return user?.email?.split('@')[0] ?? '';
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      session,
      loading,
      configured: isSupabaseConfigured,
      configError: supabaseConfigError,
      displayName,
      signIn,
      signUp,
      signOut,
    }),
    [user, session, loading, displayName, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
