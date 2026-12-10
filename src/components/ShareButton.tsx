import { useState, type MouseEvent } from 'react';
import { useToast } from '../hooks/useToast';
import { shareActivity } from '../lib/share';
import { ShareIcon } from './icons';
import type { Activity } from '../types';

interface ShareButtonProps {
  activity: Activity;
  withLabel?: boolean;
  className?: string;
}

export function ShareButton({ activity, withLabel = false, className = '' }: ShareButtonProps) {
  const { notify } = useToast();
  const [pending, setPending] = useState(false);

  const handleClick = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (pending) {
      return;
    }

    setPending(true);
    try {
      const result = await shareActivity(activity.title, activity.id);
      if (result === 'shared') {
        notify('¡Plan compartido!', 'success');
      } else if (result === 'copied') {
        notify('Enlace copiado. Ya puedes compartir este plan.', 'success');
      } else if (result === 'failed') {
        notify('No pudimos copiar el enlace. Puedes copiarlo desde la barra del navegador.', 'error');
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      className={`icon-button share-button ${withLabel ? 'share-button--label' : ''} ${className}`.trim()}
      onClick={(event) => {
        void handleClick(event);
      }}
      aria-label={`Compartir ${activity.title}`}
      title="Compartir plan"
      aria-busy={pending}
    >
      <ShareIcon width={withLabel ? 18 : 20} height={withLabel ? 18 : 20} />
      {withLabel && <span>Compartir</span>}
    </button>
  );
}
