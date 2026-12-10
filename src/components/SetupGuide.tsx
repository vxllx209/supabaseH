import { AlertIcon, ArrowRightIcon, ListIcon, ShieldIcon } from './icons';

export function SetupGuide() {
  return (
    <div className="setup-card">
      <div className="setup-card__heading">
        <span className="setup-card__icon" aria-hidden="true">
          <AlertIcon />
        </span>
        <div>
          <h2>Conecta tu proyecto de Supabase</h2>
          <p>
            Sin las credenciales no podemos cargar actividades, guardar favoritos ni iniciar sesión.
            No usamos datos falsos ni almacenamiento local para simular la conexión.
          </p>
        </div>
      </div>

      <ol className="setup-steps">
        <li>
          <span className="setup-steps__number">1</span>
          <div>
            <strong>Crea un proyecto en Supabase</strong>
            <p>Entra al panel, crea un proyecto nuevo y espera a que termine de prepararse.</p>
          </div>
        </li>
        <li>
          <span className="setup-steps__number">2</span>
          <div>
            <strong>Ejecuta el SQL de configuración</strong>
            <p>
              En el SQL Editor, ejecuta primero <code>supabase/schema.sql</code> y después{' '}
              <code>supabase/seed.sql</code>.
            </p>
          </div>
        </li>
        <li>
          <span className="setup-steps__number">3</span>
          <div>
            <strong>Copia las credenciales públicas</strong>
            <p>
              Ve a Project Settings → API, copia la URL del proyecto y la clave <code>anon</code>.
              Guárdalas en un archivo <code>.env</code> en la raíz del proyecto.
            </p>
          </div>
        </li>
        <li>
          <span className="setup-steps__number">4</span>
          <div>
            <strong>Reinicia el servidor</strong>
            <p>
              Detén y vuelve a ejecutar <code>npm run dev</code> para que Vite lea las variables de
              entorno.
            </p>
          </div>
        </li>
      </ol>

      <pre className="setup-code">
        <code>{`VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-anon-publica`}</code>
      </pre>

      <div className="setup-card__note">
        <ShieldIcon width={18} height={18} />
        <p>
          Usa solo la clave pública <code>anon</code>. Nunca pongas la clave{' '}
          <code>service_role</code> en el navegador.
        </p>
      </div>

      <div className="setup-card__links">
        <a
          className="btn btn--small btn--soft"
          href="https://supabase.com/dashboard"
          target="_blank"
          rel="noreferrer"
        >
          <ListIcon width={16} height={16} />
          Abrir panel de Supabase
        </a>
        <a
          className="text-link"
          href="https://supabase.com/docs/guides/getting-started/quickstarts/reactjs"
          target="_blank"
          rel="noreferrer"
        >
          Guía oficial de Supabase
          <ArrowRightIcon width={15} height={15} />
        </a>
      </div>
    </div>
  );
}
