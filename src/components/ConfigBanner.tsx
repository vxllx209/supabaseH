import { useState } from 'react';
import { isSupabaseConfigured, supabaseConfigError } from '../lib/supabase';
import { SetupGuide } from './SetupGuide';
import { AlertIcon, CloseIcon, InfoIcon } from './icons';

export function ConfigBanner() {
  const [expanded, setExpanded] = useState(false);

  if (isSupabaseConfigured) {
    return null;
  }

  return (
    <div className={`config-banner ${expanded ? 'config-banner--expanded' : ''}`}>
      <div className="config-banner__bar">
        <span className="config-banner__icon" aria-hidden="true">
          <AlertIcon width={18} height={18} />
        </span>
        <p>
          <strong>Modo de configuración:</strong>{' '}
          {supabaseConfigError ?? 'Supabase todavía no está conectado.'}
        </p>
        <button
          type="button"
          className="btn btn--small btn--ghost config-banner__toggle"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-controls="setup-guide-panel"
        >
          {expanded ? (
            <>
              <CloseIcon width={16} height={16} />
              Ocultar pasos
            </>
          ) : (
            <>
              <InfoIcon width={16} height={16} />
              Cómo configurarlo
            </>
          )}
        </button>
      </div>
      {expanded && (
        <div className="config-banner__panel" id="setup-guide-panel">
          <SetupGuide />
        </div>
      )}
    </div>
  );
}
