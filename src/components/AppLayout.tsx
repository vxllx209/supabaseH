import { Outlet } from 'react-router-dom';
import { ConfigBanner } from './ConfigBanner';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export function AppLayout() {
  return (
    <div className="app-shell">
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <Navbar />
      <ConfigBanner />
      <main id="contenido" className="app-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
