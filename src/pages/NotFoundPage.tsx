import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { CompassIcon, HomeIcon, SparklesIcon } from '../components/icons';
import { usePageTitle } from '../hooks/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Página no encontrada');

  return (
    <div className="page page--narrow">
      <span className="eyebrow eyebrow--center">
        <SparklesIcon width={14} height={14} />
        Error 404
      </span>
      <EmptyState
        title="Este rincón del planeta no existe"
        description="Puede que el enlace haya cambiado de órbita. Vuelve al inicio o explora todos los planes disponibles."
      >
        <Link to="/" className="btn btn--primary">
          <HomeIcon width={18} height={18} />
          Volver al inicio
        </Link>
        <Link to="/explorar" className="btn btn--soft">
          <CompassIcon width={18} height={18} />
          Explorar planes
        </Link>
      </EmptyState>
    </div>
  );
}
