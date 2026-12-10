export function getActivityUrl(activityId: string): string {
  return `${window.location.origin}/plan/${activityId}`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Si el portapapeles moderno falla, probamos el método clásico.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

export async function shareActivity(title: string, activityId: string): Promise<ShareResult> {
  const url = getActivityUrl(activityId);
  const shareData = {
    title: `${title} · Planeta de Planes`,
    text: `Te comparto un plan: ${title}. Encuentra más ideas en Planeta de Planes.`,
    url,
  };

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(shareData);
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  return (await copyText(url)) ? 'copied' : 'failed';
}

export function getInitials(nameOrEmail: string): string {
  const clean = nameOrEmail.trim();
  if (!clean) {
    return '?';
  }
  const parts = clean.split(/\s+/).slice(0, 2);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return parts.map((part) => part[0]).join('').toUpperCase();
}
