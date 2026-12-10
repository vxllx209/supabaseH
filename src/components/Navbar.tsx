import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useFavorites } from '../hooks/useFavorites';
import { useToast } from '../hooks/useToast';
import { getInitials } from '../lib/share';
import { PlanetLogo } from './PlanetLogo';
import {
  CloseIcon,
  HeartIcon,
  LogInIcon,
  LogOutIcon,
  MenuIcon,
  SparklesIcon,
  UserIcon,
} from './icons';

function navClass({ isActive }: { isActive: boolean }) {
  return `nav-link ${isActive ? 'is-active' : ''}`.trim();
}

export function Navbar() {
  const { user, loading, displayName, signOut } = useAuth();
  const { favoriteIds } = useFavorites();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const locationId = `${location.pathname}${location.search}`;
  const menuOpen = menuOpenFor === locationId;
  const closeMenu = () => setMenuOpenFor(null);
  const toggleMenu = () => setMenuOpenFor(menuOpen ? null : locationId);

  const handleSignOut = async () => {
    setSigningOut(true);
    const { error } = await signOut();
    setSigningOut(false);
    if (error) {
      notify(error, 'error');
      return;
    }
    notify('Cerraste sesión. Tus favoritos siguen guardados para cuando vuelvas.', 'info');
    navigate('/');
  };

  const favoritesCount = user ? favoriteIds.size : 0;
  const userLabel = displayName || user?.email || '';

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="navbar__brand" aria-label="Planeta de Planes, ir al inicio">
          <PlanetLogo />
        </Link>

        <nav className="navbar__links" aria-label="Navegación principal">
          <NavLink to="/explorar" className={navClass}>
            Explorar
          </NavLink>
          <NavLink to="/favoritos" className={navClass}>
            Favoritos
            {favoritesCount > 0 && <span className="nav-badge">{favoritesCount}</span>}
          </NavLink>
        </nav>

        <div className="navbar__actions">
          {loading ? (
            <span className="nav-loading" aria-label="Comprobando sesión">
              <span className="spinner spinner--sm" aria-hidden="true" />
            </span>
          ) : user ? (
            <div className="user-area">
              <span className="avatar" aria-hidden="true">
                {getInitials(userLabel)}
              </span>
              <span className="user-area__name" title={user.email ?? undefined}>
                {userLabel}
              </span>
              <button
                type="button"
                className="btn btn--small btn--ghost"
                onClick={() => {
                  void handleSignOut();
                }}
                disabled={signingOut}
              >
                <LogOutIcon width={16} height={16} />
                {signingOut ? 'Saliendo…' : 'Salir'}
              </button>
            </div>
          ) : (
            <div className="auth-actions">
              <Link className="btn btn--small btn--ghost" to="/entrar">
                <LogInIcon width={16} height={16} />
                Iniciar sesión
              </Link>
              <Link className="btn btn--small btn--primary" to="/crear-cuenta">
                <SparklesIcon width={16} height={16} />
                Crear cuenta
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          className="navbar__menu-button icon-button"
          onClick={toggleMenu}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-menu" id="mobile-menu">
          <nav className="mobile-menu__links" aria-label="Navegación móvil">
            <NavLink to="/explorar" className={navClass} onClick={closeMenu}>
              Explorar
            </NavLink>
            <NavLink to="/favoritos" className={navClass} onClick={closeMenu}>
              Favoritos
              {favoritesCount > 0 && <span className="nav-badge">{favoritesCount}</span>}
            </NavLink>
          </nav>

          <div className="mobile-menu__account">
            {user ? (
              <>
                <div className="mobile-user">
                  <span className="avatar" aria-hidden="true">
                    {getInitials(userLabel)}
                  </span>
                  <div>
                    <strong>{userLabel}</strong>
                    <span>{user.email}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn--soft btn--block"
                  onClick={() => {
                    void handleSignOut();
                  }}
                  disabled={signingOut}
                >
                  <LogOutIcon width={17} height={17} />
                  {signingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
                </button>
              </>
            ) : (
              <>
                <Link to="/entrar" className="btn btn--soft btn--block" onClick={closeMenu}>
                  <LogInIcon width={17} height={17} />
                  Iniciar sesión
                </Link>
                <Link to="/crear-cuenta" className="btn btn--primary btn--block" onClick={closeMenu}>
                  <UserIcon width={17} height={17} />
                  Crear cuenta
                </Link>
              </>
            )}
          </div>

          <p className="mobile-menu__note">
            <HeartIcon width={15} height={15} />
            Guarda tus planes favoritos y recupéralos cuando quieras.
          </p>
        </div>
      )}
    </header>
  );
}
