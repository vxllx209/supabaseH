import { useEffect } from 'react';

const BASE_TITLE = 'Planeta de Planes';

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE_TITLE}` : `${BASE_TITLE} · Tu próximo plan empieza aquí`;
  }, [title]);
}
