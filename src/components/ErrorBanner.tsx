import type { ReactNode } from 'react';
import { AlertIcon, RefreshIcon } from './icons';

interface ErrorBannerProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  children?: ReactNode;
}

export function ErrorBanner({
  title = 'No pudimos cargar esta información',
  message,
  onRetry,
  retryLabel = 'Reintentar',
  children,
}: ErrorBannerProps) {
  return (
    <div className="error-banner" role="alert">
      <span className="error-banner__icon" aria-hidden="true">
        <AlertIcon />
      </span>
      <div className="error-banner__content">
        <h2 className="error-banner__title">{title}</h2>
        <p className="error-banner__message">{message}</p>
        {(onRetry || children) && (
          <div className="error-banner__actions">
            {onRetry && (
              <button type="button" className="btn btn--small btn--soft" onClick={onRetry}>
                <RefreshIcon width={16} height={16} />
                {retryLabel}
              </button>
            )}
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
