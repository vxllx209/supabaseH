import { Link } from 'react-router-dom';
import {
  BUDGET_HINTS,
  BUDGET_LABELS,
  COMPANY_LABELS,
  COMPANY_ORDER,
  getDurationLabel,
  MOOD_CLASS,
  MOOD_LABELS,
} from '../lib/constants';
import type { Activity, CompanyType } from '../types';
import { FavoriteButton } from './FavoriteButton';
import { MoodIcon } from './MoodIcon';
import { ShareButton } from './ShareButton';
import {
  ArrowRightIcon,
  ClockIcon,
  HomeIcon,
  StarIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
} from './icons';

const COMPANY_ICONS = {
  solo: UserIcon,
  amigos: UsersIcon,
  familia: HomeIcon,
} as const;

function CompanyChip({ company }: { company: CompanyType }) {
  const Icon = COMPANY_ICONS[company];
  return (
    <span className="meta-chip">
      <Icon width={15} height={15} />
      {COMPANY_LABELS[company]}
    </span>
  );
}

export function ActivityCard({ activity }: { activity: Activity }) {
  const moodClass = MOOD_CLASS[activity.mood];
  const companies = COMPANY_ORDER.filter((company) => activity.company_types.includes(company));
  const visibleMaterials = activity.materials.slice(0, 3);
  const extraMaterials = activity.materials.length - visibleMaterials.length;

  return (
    <article className="activity-card" data-mood={moodClass}>
      <div className="activity-card__top">
        <span className={`mood-chip mood-chip--${moodClass}`}>
          <MoodIcon mood={activity.mood} width={15} height={15} />
          {MOOD_LABELS[activity.mood]}
        </span>
        <div className="activity-card__actions">
          <FavoriteButton activity={activity} />
          <ShareButton activity={activity} />
        </div>
      </div>

      <div className="activity-card__body">
        <p className="activity-card__category">{activity.category}</p>
        <h3 className="activity-card__title">
          <Link to={`/plan/${activity.id}`}>{activity.title}</Link>
        </h3>
        <p className="activity-card__description">{activity.description}</p>
      </div>

      <div className="activity-card__meta">
        <span className="meta-chip" title="Duración aproximada">
          <ClockIcon width={15} height={15} />
          {getDurationLabel(activity.duration_minutes)}
        </span>
        <span className="meta-chip" title={BUDGET_HINTS[activity.budget_level]}>
          <WalletIcon width={15} height={15} />
          {BUDGET_LABELS[activity.budget_level]}
        </span>
      </div>

      <div className="activity-card__company">
        {companies.map((company) => (
          <CompanyChip key={company} company={company} />
        ))}
      </div>

      <p className="activity-card__materials">
        <span>Necesitas:</span>{' '}
        {visibleMaterials.length > 0
          ? `${visibleMaterials.join(' · ')}${extraMaterials > 0 ? ` y ${extraMaterials} más` : ''}`
          : 'solo ganas de empezar'}
      </p>

      <div className="activity-card__footer">
        <Link className="card-link" to={`/plan/${activity.id}`}>
          Ver detalles
          <ArrowRightIcon width={17} height={17} />
        </Link>
        {activity.is_featured && (
          <span className="featured-chip" title="Idea destacada">
            <StarIcon width={13} height={13} />
            Popular
          </span>
        )}
      </div>
    </article>
  );
}

export function ActivityCardSkeleton() {
  return (
    <div className="activity-card activity-card--skeleton" aria-hidden="true">
      <div className="skeleton-line skeleton-line--sm" />
      <div className="skeleton-line skeleton-line--title" />
      <div className="skeleton-line" />
      <div className="skeleton-line skeleton-line--short" />
      <div className="skeleton-pills">
        <div className="skeleton-pill" />
        <div className="skeleton-pill" />
      </div>
      <div className="skeleton-line skeleton-line--short" />
      <div className="skeleton-line skeleton-line--footer" />
    </div>
  );
}
