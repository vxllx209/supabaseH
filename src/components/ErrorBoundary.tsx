import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Planeta de Planes] Error inesperado:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fatal-error">
          <span className="fatal-error__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 3l9.2 16H2.8L12 3Z" strokeLinejoin="round" />
              <path d="M12 9v4.5M12 17h.01" strokeLinecap="round" />
            </svg>
          </span>
          <h1>Algo se salió de órbita</h1>
          <p>
            Tuvimos un problema inesperado al mostrar esta página. Recarga o vuelve al inicio para
            seguir explorando planes.
          </p>
          <div className="fatal-error__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => window.location.assign('/')}
            >
              Volver al inicio
            </button>
            <button type="button" className="btn btn--soft" onClick={() => window.location.reload()}>
              Recargar la página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
