import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PlanetLogo } from './PlanetLogo';
import {
  ArrowLeftIcon,
  HeartIcon,
  ShieldIcon,
  SparklesIcon,
  StarIcon,
} from './icons';

interface AuthLayoutProps {
  mode: 'login' | 'register';
  children: ReactNode;
}

export function AuthLayout({ mode, children }: AuthLayoutProps) {
  const isLogin = mode === 'login';

  return (
    <div className="auth-page">
      <aside className="auth-visual">
        <Link to="/" className="auth-visual__brand" aria-label="Planeta de Planes, ir al inicio">
          <PlanetLogo />
        </Link>

        <div className="auth-visual__content">
          <span className="eyebrow">
            <SparklesIcon width={14} height={14} />
            {isLogin ? 'Tu órbita te espera' : 'Bienvenido al planeta'}
          </span>
          <h1>
            {isLogin ? (
              <>
                Qué bueno <span className="gradient-text">verte de nuevo</span>
              </>
            ) : (
              <>
                Crea tu <span className="gradient-text">pasaporte de planes</span>
              </>
            )}
          </h1>
          <p>
            {isLogin
              ? 'Tus favoritos siguen guardados en tu cuenta. Entra y retoma la inspiración donde la dejaste.'
              : 'Una cuenta te permite guardar ideas, mantener tus favoritos entre visitas y volver cuando necesites un plan.'}
          </p>

          <ul className="auth-perks">
            <li>
              <span className="auth-perks__icon auth-perks__icon--coral">
                <HeartIcon width={17} height={17} />
              </span>
              Guarda tus planes favoritos
            </li>
            <li>
              <span className="auth-perks__icon auth-perks__icon--turquoise">
                <StarIcon width={17} height={17} />
              </span>
              Encuentra ideas a tu medida
            </li>
            <li>
              <span className="auth-perks__icon auth-perks__icon--violet">
                <ShieldIcon width={17} height={17} />
              </span>
              Datos seguros con Supabase Auth
            </li>
          </ul>
        </div>

        <div className="auth-visual__planet" aria-hidden="true">
          <span className="auth-visual__planet-body" />
          <span className="auth-visual__planet-ring" />
          <span className="auth-visual__star auth-visual__star--one" />
          <span className="auth-visual__star auth-visual__star--two" />
          <span className="auth-visual__star auth-visual__star--three" />
        </div>

        <p className="auth-visual__footer">Tu próximo plan empieza aquí.</p>
      </aside>

      <main className="auth-main">
        <div className="auth-main__top">
          <Link to="/" className="auth-main__brand" aria-label="Planeta de Planes, ir al inicio">
            <PlanetLogo />
          </Link>
          <Link to="/" className="back-link">
            <ArrowLeftIcon width={16} height={16} />
            Volver al inicio
          </Link>
        </div>
        <div className="auth-card">{children}</div>
        <p className="auth-main__footer">
          Planeta de Planes · Ideas para gente curiosa
        </p>
      </main>
    </div>
  );
}
