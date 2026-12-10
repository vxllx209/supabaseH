import { Link } from 'react-router-dom';
import { PlanetLogo } from './PlanetLogo';
import { HeartIcon, SparklesIcon } from './icons';

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <Link to="/" aria-label="Planeta de Planes, ir al inicio">
            <PlanetLogo />
          </Link>
          <p>
            Un planeta de ideas para cuando no sabes qué hacer. Elige tu ánimo, tu tiempo y tu
            compañía; nosotros ponemos los planes.
          </p>
          <span className="footer__badge">
            <SparklesIcon width={15} height={15} />
            Hecho para gente curiosa
          </span>
        </div>

        <div className="footer__columns">
          <div className="footer__column">
            <h2>Explorar</h2>
            <Link to="/">Inicio</Link>
            <Link to="/explorar">Todos los planes</Link>
            <Link to="/favoritos">
              <HeartIcon width={14} height={14} />
              Mis favoritos
            </Link>
          </div>
          <div className="footer__column">
            <h2>Tu cuenta</h2>
            <Link to="/entrar">Iniciar sesión</Link>
            <Link to="/crear-cuenta">Crear cuenta</Link>
          </div>
          <div className="footer__column">
            <h2>Buenas vibras</h2>
            <span>Planes sin gastar de más</span>
            <span>Ideas para todas las edades</span>
            <span>Instrucciones claras y seguras</span>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <p>© {new Date().getFullYear()} Planeta de Planes. Tu próximo plan empieza aquí.</p>
        <p className="footer__tech">Datos y cuentas gestionados con Supabase.</p>
      </div>
    </footer>
  );
}
