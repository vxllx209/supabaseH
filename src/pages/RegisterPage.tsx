import { useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { SetupGuide } from '../components/SetupGuide';
import { PageLoader } from '../components/Spinner';
import {
  AlertIcon,
  CheckCircleIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  ShieldIcon,
  SparklesIcon,
  UserIcon,
} from '../components/icons';
import { useAuth } from '../hooks/useAuth';
import { usePageTitle } from '../hooks/usePageTitle';
import { useToast } from '../hooks/useToast';
import { getSafeRedirect } from '../lib/redirect';
import { isSupabaseConfigured } from '../lib/supabase';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).+$/;

interface FieldErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function RegisterPage() {
  usePageTitle('Crear cuenta');
  const { user, loading, signUp } = useAuth();
  const { notify } = useToast();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get('redirect'));
  const redirectQuery = `?redirect=${encodeURIComponent(redirectTo)}`;

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  if (loading) {
    return (
      <AuthLayout mode="register">
        <PageLoader label="Preparando tu cuenta…" />
      </AuthLayout>
    );
  }

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  if (!isSupabaseConfigured) {
    return (
      <AuthLayout mode="register">
        <SetupGuide />
      </AuthLayout>
    );
  }

  if (confirmationEmail) {
    return (
      <AuthLayout mode="register">
        <div className="auth-card__header">
          <span className="eyebrow">
            <CheckCircleIcon width={14} height={14} />
            Casi listo
          </span>
          <h2>Revisa tu correo</h2>
          <p>Enviamos un enlace de confirmación a tu bandeja de entrada.</p>
        </div>

        <div className="auth-alert auth-alert--success" role="status">
          <MailIcon width={18} height={18} />
          <p>
            Te escribimos a <strong>{confirmationEmail}</strong>. Abre el enlace para activar tu
            cuenta. Si no lo ves, revisa la carpeta de spam.
          </p>
        </div>

        <div className="auth-stack">
          <Link to="/" className="btn btn--primary btn--block">
            <SparklesIcon width={17} height={17} />
            Volver al inicio
          </Link>
          <Link to={`/entrar${redirectQuery}`} className="btn btn--soft btn--block">
            Ya confirmé mi correo, iniciar sesión
          </Link>
          <button
            type="button"
            className="btn btn--ghost btn--block"
            onClick={() => {
              setConfirmationEmail(null);
              setPassword('');
              setConfirmPassword('');
              setFormError(null);
            }}
          >
            Usar otro correo
          </button>
        </div>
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
      errors.password = 'Crea una contraseña.';
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
    } else if (!PASSWORD_PATTERN.test(password)) {
      errors.password = 'Incluye al menos una letra y un número.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Repite tu contraseña.';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Las contraseñas no coinciden.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    const { error, needsConfirmation } = await signUp(cleanEmail, password, displayName);
    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }

    if (needsConfirmation) {
      setConfirmationEmail(cleanEmail);
      notify('Te enviamos un correo para confirmar tu cuenta.', 'info');
      return;
    }

    notify('¡Tu cuenta está lista! Ya puedes guardar tus planes favoritos.', 'success');
  };

  return (
    <AuthLayout mode="register">
      <div className="auth-card__header">
        <span className="eyebrow">
          <SparklesIcon width={14} height={14} />
          Crear cuenta
        </span>
        <h2>Empieza tu colección de planes</h2>
        <p>Solo necesitas un correo y una contraseña. Es gratis.</p>
      </div>

      {formError && (
        <div className="auth-alert auth-alert--error" role="alert">
          <AlertIcon width={18} height={18} />
          <p>{formError}</p>
        </div>
      )}

      <form className="auth-form" onSubmit={(event) => void handleSubmit(event)} noValidate>
        <div className="form-field">
          <div className="form-field__label-row">
            <label htmlFor="register-name">Nombre (opcional)</label>
            <span className="form-hint">Así te saludamos</span>
          </div>
          <div className="input-shell">
            <UserIcon width={18} height={18} />
            <input
              id="register-name"
              type="text"
              name="name"
              autoComplete="name"
              placeholder="¿Cómo te llamas?"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              disabled={submitting}
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="register-email">Correo electrónico</label>
          <div className={`input-shell ${fieldErrors.email ? 'has-error' : ''}`}>
            <MailIcon width={18} height={18} />
            <input
              id="register-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="nombre@correo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
              disabled={submitting}
            />
          </div>
          {fieldErrors.email && (
            <p className="form-error" id="register-email-error">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="form-field">
          <div className="form-field__label-row">
            <label htmlFor="register-password">Contraseña</label>
            <span className="form-hint">Mínimo {MIN_PASSWORD_LENGTH} caracteres</span>
          </div>
          <div className={`input-shell ${fieldErrors.password ? 'has-error' : ''}`}>
            <LockIcon width={18} height={18} />
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              name="new-password"
              autoComplete="new-password"
              placeholder="Crea una contraseña segura"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? 'register-password-error' : 'register-password-hint'
              }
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
          <p className="form-hint" id="register-password-hint">
            Usa al menos {MIN_PASSWORD_LENGTH} caracteres e incluye letras y números.
          </p>
          {fieldErrors.password && (
            <p className="form-error" id="register-password-error">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="register-confirm">Repite la contraseña</label>
          <div className={`input-shell ${fieldErrors.confirmPassword ? 'has-error' : ''}`}>
            <LockIcon width={18} height={18} />
            <input
              id="register-confirm"
              type={showPassword ? 'text' : 'password'}
              name="confirm-password"
              autoComplete="new-password"
              placeholder="Escribe la misma contraseña"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              aria-describedby={fieldErrors.confirmPassword ? 'register-confirm-error' : undefined}
              disabled={submitting}
            />
          </div>
          {fieldErrors.confirmPassword && (
            <p className="form-error" id="register-confirm-error">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        <button type="submit" className="btn btn--primary btn--block btn--large" disabled={submitting}>
          {submitting ? (
            <>
              <span className="spinner spinner--sm" aria-hidden="true" />
              Creando tu cuenta…
            </>
          ) : (
            <>
              <SparklesIcon width={19} height={19} />
              Crear mi cuenta gratis
            </>
          )}
        </button>
      </form>

      <p className="auth-secure">
        <ShieldIcon width={16} height={16} />
        Tu cuenta se gestiona de forma segura con Supabase Auth.
      </p>

      <div className="auth-switch">
        <p>¿Ya tienes una cuenta?</p>
        <Link to={`/entrar${redirectQuery}`} className="btn btn--soft btn--block">
          Iniciar sesión
        </Link>
      </div>
    </AuthLayout>
  );
}
