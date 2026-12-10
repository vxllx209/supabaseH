import { useContext } from 'react';
import { ActivitiesContext } from '../context/activities-context';

export function useActivities() {
  const context = useContext(ActivitiesContext);
  if (!context) {
    throw new Error('useActivities debe usarse dentro de ActivitiesProvider.');
  }
  return context;
}
