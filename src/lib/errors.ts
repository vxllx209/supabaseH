interface ErrorLike {
  message?: string;
  code?: string;
  status?: number;
  name?: string;
}

function readError(error: unknown): ErrorLike {
  if (error && typeof error === 'object') {
    const value = error as ErrorLike;
    return {
      message: value.message ?? '',
      code: value.code ?? '',
      status: value.status,
      name: value.name,
    };
  }
  if (typeof error === 'string') {
    return { message: error };
  }
  return {};
}

function isNetworkError(message: string): boolean {
  return /failed to fetch|networkerror|load failed|fetch failed|network request failed|econnrefused/i.test(
    message,
  );
}

export function describeAuthError(error: unknown): string {
  const { message = '', code = '' } = readError(error);
  const normalized = `${code} ${message}`.toLowerCase();

  if (normalized.includes('invalid login credentials') || code === 'invalid_credentials') {
    return 'Correo o contraseña incorrectos. Revisa tus datos e inténtalo de nuevo.';
  }
  if (normalized.includes('email not confirmed') || code === 'email_not_confirmed') {
    return 'Tu correo todavía no está confirmado. Abre el enlace que te enviamos y vuelve a intentarlo.';
  }
  if (
    normalized.includes('already registered') ||
    normalized.includes('user already exists') ||
    code === 'user_already_exists' ||
    code === 'email_exists'
  ) {
    return 'Ya existe una cuenta con este correo. Inicia sesión o usa otro correo.';
  }
  if (normalized.includes('weak password') || code === 'weak_password') {
    return 'La contraseña es demasiado débil. Usa al menos 8 caracteres e incluye letras y números.';
  }
  if (
    normalized.includes('rate limit') ||
    code === 'over_email_send_rate_limit' ||
    code === 'over_request_rate_limit'
  ) {
    return 'Demasiados intentos seguidos. Espera un momento y vuelve a probar.';
  }
  if (normalized.includes('signup') && normalized.includes('disabled')) {
    return 'El registro de nuevas cuentas está desactivado en este proyecto de Supabase.';
  }
  if (normalized.includes('password should be') || normalized.includes('valid email')) {
    return 'Revisa los datos: el correo debe ser válido y la contraseña debe cumplir el mínimo de seguridad.';
  }
  if (normalized.includes('invalid api key') || normalized.includes('jwt')) {
    return 'La clave pública de Supabase no es válida. Revisa VITE_SUPABASE_ANON_KEY en tu archivo .env.';
  }

  console.error('[Planeta de Planes] Error de autenticación:', error);
  return 'No pudimos completar la operación. Revisa tu conexión e inténtalo de nuevo.';
}

export function describeDataError(error: unknown): string {
  const { message = '', code = '' } = readError(error);
  const normalized = `${code} ${message}`.toLowerCase();

  if (isNetworkError(message)) {
    return 'No pudimos conectar con Supabase. Revisa tu conexión y que VITE_SUPABASE_URL sea correcta.';
  }
  if (normalized.includes('invalid api key') || normalized.includes('jwt')) {
    return 'La clave pública de Supabase no es válida. Revisa VITE_SUPABASE_ANON_KEY en tu archivo .env.';
  }
  if (
    normalized.includes('does not exist') ||
    normalized.includes('could not find the table') ||
    normalized.includes('schema cache') ||
    code === '42P01'
  ) {
    return 'La base de datos todavía no tiene las tablas necesarias. Ejecuta el archivo supabase/schema.sql y luego supabase/seed.sql en el SQL Editor de Supabase.';
  }
  if (normalized.includes('row-level security')) {
    return 'Las políticas de seguridad (RLS) impidieron la operación. Revisa el SQL de configuración.';
  }
  if (normalized.includes('permission denied') || code === '42501' || code === 'PGRST301') {
    return 'Supabase rechazó la operación por permisos. Revisa las políticas RLS y las variables de entorno.';
  }

  console.error('[Planeta de Planes] Error de datos:', error);
  return 'No pudimos cargar la información. Vuelve a intentarlo en unos segundos.';
}
