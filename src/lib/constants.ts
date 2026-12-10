import type {
  BudgetLevel,
  CompanyType,
  DurationBucket,
  FilterOption,
  Mood,
} from '../types';

export const MOOD_OPTIONS: readonly FilterOption<Mood>[] = [
  { value: 'creativo', label: 'Creativo', hint: 'Para imaginar y crear' },
  { value: 'tranquilo', label: 'Tranquilo', hint: 'Para bajar el ritmo' },
  { value: 'con energía', label: 'Con energía', hint: 'Para activarse' },
  { value: 'social', label: 'Social', hint: 'Para compartir' },
  { value: 'curioso', label: 'Curioso', hint: 'Para descubrir' },
];

export const DURATION_OPTIONS: readonly FilterOption<DurationBucket>[] = [
  { value: '10-15', label: '10–15 min', hint: 'Una pausa corta' },
  { value: '30', label: '30 min', hint: 'Media tarde' },
  { value: '60+', label: '1 hora o más', hint: 'Plan completo' },
];

export const BUDGET_OPTIONS: readonly FilterOption<BudgetLevel>[] = [
  { value: 'gratis', label: 'Gratis', hint: 'Sin gastar nada' },
  { value: 'bajo', label: 'Bajo', hint: 'Con pocos ingredientes' },
  { value: 'flexible', label: 'Flexible', hint: 'Se adapta a tu bolsillo' },
];

export const COMPANY_OPTIONS: readonly FilterOption<CompanyType>[] = [
  { value: 'solo', label: 'Solo', hint: 'A tu ritmo' },
  { value: 'amigos', label: 'Con amigos', hint: 'Para compartir' },
  { value: 'familia', label: 'En familia', hint: 'Para todas las edades' },
];

export const MOOD_LABELS: Record<Mood, string> = {
  creativo: 'Creativo',
  tranquilo: 'Tranquilo',
  'con energía': 'Con energía',
  social: 'Social',
  curioso: 'Curioso',
};

export const MOOD_CLASS: Record<Mood, string> = {
  creativo: 'creativo',
  tranquilo: 'tranquilo',
  'con energía': 'energia',
  social: 'social',
  curioso: 'curioso',
};

export const BUDGET_LABELS: Record<BudgetLevel, string> = {
  gratis: 'Gratis',
  bajo: 'Bajo',
  flexible: 'Flexible',
};

export const BUDGET_HINTS: Record<BudgetLevel, string> = {
  gratis: 'No necesitas gastar nada.',
  bajo: 'Solo materiales sencillos o lo que ya tienes.',
  flexible: 'Puedes gastar poco o adaptarlo a lo que tengas.',
};

export const COMPANY_LABELS: Record<CompanyType, string> = {
  solo: 'Solo',
  amigos: 'Con amigos',
  familia: 'En familia',
};

export const COMPANY_ADAPTATION_LABELS: Record<CompanyType, string> = {
  solo: 'Si estás solo',
  amigos: 'Con amigos',
  familia: 'En familia',
};

export const COMPANY_ORDER: readonly CompanyType[] = ['solo', 'amigos', 'familia'];

export function getMoodOption(mood: Mood): FilterOption<Mood> {
  return MOOD_OPTIONS.find((option) => option.value === mood) ?? MOOD_OPTIONS[0];
}

export function getDurationLabel(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
}
