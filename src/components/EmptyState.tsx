import type { ReactNode } from 'react';
import { CompassIcon, SparklesIcon } from './icons';

interface EmptyStateProps {
  title: string;
  description: string;
  children?: ReactNode;
  compact?: boolean;
}

export function EmptyState({ title, description, children, compact = false }: EmptyStateProps) {
  return (
    <div className={`empty-state ${compact ? 'empty-state--compact' : ''}`}>
      <div className="empty-state__art" aria-hidden="true">
        <span className="empty-state__planet" />
        <span className="empty-state__ring" />
        <span className="empty-state__star empty-state__star--one">
          <SparklesIcon width={18} height={18} />
        </span>
        <span className="empty-state__star empty-state__star--two">
          <CompassIcon width={20} height={20} />
        </span>
      </div>
      <h2 className="empty-state__title">{title}</h2>
      <p className="empty-state__description">{description}</p>
      {children && <div className="empty-state__actions">{children}</div>}
    </div>
  );
}
