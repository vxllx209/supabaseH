import { useId, type ReactNode } from 'react';
import {
  BUDGET_OPTIONS,
  COMPANY_OPTIONS,
  DURATION_OPTIONS,
  MOOD_CLASS,
  MOOD_OPTIONS,
} from '../lib/constants';
import { countActiveFilters } from '../lib/filters';
import type { ActivityFilters, FilterOption } from '../types';
import { MoodIcon } from './MoodIcon';
import { ClockIcon, CloseIcon, SlidersIcon, UsersIcon, WalletIcon } from './icons';

interface FilterBarProps {
  filters: ActivityFilters;
  onChange: (filters: ActivityFilters) => void;
  footer?: ReactNode;
}

function FilterGroup<T extends string>({
  label,
  hint,
  options,
  selected,
  onSelect,
  renderIcon,
}: {
  label: string;
  hint: string;
  options: readonly FilterOption<T>[];
  selected: T | null;
  onSelect: (value: T) => void;
  renderIcon: (value: T) => ReactNode;
}) {
  const labelId = useId();

  return (
    <div className="filter-group" role="group" aria-labelledby={labelId}>
      <div className="filter-group__heading">
        <span className="filter-group__label" id={labelId}>
          {label}
        </span>
        <span className="filter-group__hint">{hint}</span>
      </div>
      <div className="filter-options">
        {options.map((option) => {
          const active = selected === option.value;
          return (
            <button
              key={option.value}
              type="button"
              className={`filter-pill ${active ? 'is-selected' : ''}`}
              onClick={() => onSelect(option.value)}
              aria-pressed={active}
              title={option.hint}
            >
              {renderIcon(option.value)}
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FilterBar({ filters, onChange, footer }: FilterBarProps) {
  const titleId = useId();
  const activeCount = countActiveFilters(filters);

  const update = <K extends keyof ActivityFilters>(key: K, value: ActivityFilters[K]) => {
    const nextValue = filters[key] === value ? null : value;
    onChange({ ...filters, [key]: nextValue });
  };

  const clear = () => {
    onChange({ mood: null, duration: null, budget: null, company: null });
  };

  return (
    <section className="filter-card" aria-labelledby={titleId}>
      <header className="filter-card__header">
        <div className="filter-card__heading">
          <span className="filter-card__icon" aria-hidden="true">
            <SlidersIcon />
          </span>
          <div>
            <h2 id={titleId}>Encuentra tu plan ideal</h2>
            <p>Combina ánimo, tiempo, presupuesto y compañía. Puedes dejar filtros en blanco.</p>
          </div>
        </div>
        {activeCount > 0 && (
          <button type="button" className="btn btn--small btn--ghost" onClick={clear}>
            <CloseIcon width={15} height={15} />
            Limpiar ({activeCount})
          </button>
        )}
      </header>

      <div className="filter-groups">
        <FilterGroup
          label="Ánimo"
          hint="¿Cómo te sientes?"
          options={MOOD_OPTIONS}
          selected={filters.mood}
          onSelect={(value) => update('mood', value)}
          renderIcon={(value) => (
            <span className={`filter-pill__mood mood-dot--${MOOD_CLASS[value]}`}>
              <MoodIcon mood={value} width={16} height={16} />
            </span>
          )}
        />
        <FilterGroup
          label="Tiempo"
          hint="¿Cuánto tienes?"
          options={DURATION_OPTIONS}
          selected={filters.duration}
          onSelect={(value) => update('duration', value)}
          renderIcon={() => <ClockIcon width={16} height={16} />}
        />
        <FilterGroup
          label="Presupuesto"
          hint="¿Cuánto quieres gastar?"
          options={BUDGET_OPTIONS}
          selected={filters.budget}
          onSelect={(value) => update('budget', value)}
          renderIcon={() => <WalletIcon width={16} height={16} />}
        />
        <FilterGroup
          label="Compañía"
          hint="¿Con quién estás?"
          options={COMPANY_OPTIONS}
          selected={filters.company}
          onSelect={(value) => update('company', value)}
          renderIcon={() => <UsersIcon width={16} height={16} />}
        />
      </div>

      {footer && <div className="filter-card__footer">{footer}</div>}
    </section>
  );
}
