import type { SVGProps } from 'react';
import { BoltIcon, ChatIcon, LightbulbIcon, MoonIcon, PaletteIcon } from './icons';
import type { Mood } from '../types';

const MOOD_ICONS = {
  creativo: PaletteIcon,
  tranquilo: MoonIcon,
  'con energía': BoltIcon,
  social: ChatIcon,
  curioso: LightbulbIcon,
} as const;

export function MoodIcon({ mood, ...props }: SVGProps<SVGSVGElement> & { mood: Mood }) {
  const Icon = MOOD_ICONS[mood];
  return <Icon {...props} />;
}
