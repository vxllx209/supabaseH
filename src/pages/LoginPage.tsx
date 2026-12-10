import { useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { SetupGuide } from '../components/SetupGuide';
import { PageLoader } from '../components/Spinner';
import {
  AlertIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  LogInIcon,
  MailIcon,
  SparklesIcon,
} from '../components/icons';
import { useAuth } from '../hooks/useAuth';
import { usePageTitle } from '../hooks/usePageTitle';
import { useToast } from '../hooks/useToast';
import { getSafeRedirect } from '../lib/redirect';
import { isSupabaseConfigured } from '../lib/supabase';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  email?: string;
  password?: string;
}

export function LoginPage() {
  usePageTitle('Iniciar sesión');
  const { user, loading, signIn } = useAuth();
  const { notify } = useToast();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get('redirect'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectQuery = `?redirect=${encodeURIComponent(redirectTo)}`;

  if (loading) {
    return (
      <AuthLayout mode="login">
        <PageLoader label="Comprobando tu sesión…" />
      </AuthLayout>
    );
  }

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  if (!isSupabaseConfigured) {
    return (
      <AuthLayout mode="login">
        <SetupGuide />
      </AuthLayout>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const errors: FieldErrors = {};
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      errors.email = 'Escribe tu correo electrónico.';
    } else if (!EMAIL_PATTERN.test(cleanEmail)) {
      errors.email = 'Escribe un correo válido, por ejemplo nombre@correo.com.';
    }

    if (!password) {
      errors.password = 'Escribe tu contraseña.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    const { error } = await signIn(cleanEmail, password);
    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }

    notify('¡Hola de nuevo! Tu sesión está lista.', 'success');
  };

  return (
    <AuthLayout mode="login">
      <div className="auth-card__header">
        <span className="eyebrow">
          <LogInIcon width={14} height={14} />
          Iniciar sesión
        </span>
        <h2>Entra a tu cuenta</h2>
        <p>Recupera tus favoritos y sigue explorando planes a tu medida.</p>
      </div>

      {formError && (
        <div className="auth-alert auth-alert--error" role="alert">
          <AlertIcon width={18} height={18} />
          <p>{formError}</p>
        </div>
      )}

      <form className="auth-form" onSubmit={(event) => void handleSubmit(event)} noValidate>
        <div className="form-field">
          <label htmlFor="login-email">Correo electrónico</label>
          <div className={`input-shell ${fieldErrors.email ? 'has-error' : ''}`}>
            <MailIcon width={18} height={18} />
            <input
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="nombre@correo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              disabled={submitting}
            />
          </div>
          {fieldErrors.email && (
            <p className="form-error" id="login-email-error">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="form-field">
          <div className="form-field__label-row">
            <label htmlFor="login-password">Contraseña</label>
          </div>
          <div className={`input-shell ${fieldErrors.password ? 'has-error' : ''}`}>
            <LockIcon width={18} height={18} />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              placeholder="Tu contraseña"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
              disabled={submitting}
            />
            <button
              type="button"
              className="input-shell__toggle"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {showPassword ? <EyeOffIcon width={18} height={18} /> : <EyeIcon width={18} height={18} />}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="form-error" id="login-password-error">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <button type="submit" className="btn btn--primary btn--block btn--large" disabled={submitting}>
          {submitting ? (
            <>
              <span className="spinner spinner--sm" aria-hidden="true" />
              Entrando…
            </>
          ) : (
            <>
              <LogInIcon width={19} height={19} />
              Iniciar sesión
            </>
          )}
        </button>
      </form>

      <div className="auth-switch">
        <p>¿Todavía no tienes cuenta?</p>
        <Link to={`/crear-cuenta${redirectQuery}`} className="btn btn--soft btn--block">
          <SparklesIcon width={17} height={17} />
          Crear una cuenta gratis
        </Link>
      </div>

      <p className="auth-note">
        Explora el catálogo sin cuenta. Solo necesitas iniciar sesión para guardar favoritos.
      </p>
    </AuthLayout>
  );
}
