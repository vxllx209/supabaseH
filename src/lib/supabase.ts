import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';
const placeholderPattern = /(tu-proyecto|tu-clave|your-project|your-anon|changeme|example)/i;

interface SupabaseSetup {
  client: SupabaseClient | null;
  error: string | null;
}

function createSupabaseSetup(): SupabaseSetup {
  if (!rawUrl || !rawKey) {
    return {
      client: null,
      error:
        'Faltan las variables de entorno de Supabase. Crea un archivo .env con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.',
    };
  }

  if (placeholderPattern.test(rawUrl) || placeholderPattern.test(rawKey)) {
    return {
      client: null,
      error:
        'Las variables de entorno todavía tienen valores de ejemplo. Reemplázalas por la URL del proyecto y la clave anon de tu panel de Supabase.',
    };
  }

  try {
    return {
      client: createClient(rawUrl, rawKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }),
      error: null,
    };
  } catch {
    return {
      client: null,
      error:
        'No pudimos iniciar el cliente de Supabase. Revisa que VITE_SUPABASE_URL sea una URL válida y que la clave anon sea correcta.',
    };
  }
}

const setup = createSupabaseSetup();

export const supabase = setup.client;
export const supabaseConfigError = setup.error;
export const isSupabaseConfigured = supabase !== null;
export const SUPABASE_SETUP_ERROR = setup.error;
