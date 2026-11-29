import Image from 'next/image';
import type { DishAvailability } from '@/actions/admin-menu';
import { formatBs, getDishPhotoUrl } from '@/lib/admin-constants';
import { Badge } from '@/components/ui/Badge';

export interface PublicDish {
  id: number;
  categoryId: number;
  name: string;
  description: string | null;
  priceBs: number;
  photoPath: string | null;
  availability: DishAvailability;
  isFeatured: boolean;
}

interface DishCardProps {
  dish: PublicDish;
  tone?: 'paper' | 'night';
  headingAs?: 'h3' | 'h4';
}

const DISH_BLUR_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAP0lEQVR4nAE0AMv/APPq4N/QxtvJwP748wDr39aJflx/el+yqrAA7eXdo5aJkoZ4uLCmAP37+N7VyNbPxe7r4hS9G51I1w2XAAAAAElFTkSuQmCC';

function renderAvailabilityBadge(availability: DishAvailability) {
  switch (availability) {
    case 'disponible':
      return <Badge variant="ok">Disponible</Badge>;
    case 'agotado_hoy':
      return <Badge variant="warn">Agotado por hoy</Badge>;
    case 'no_disponible_temporalmente':
      return <Badge variant="danger">No disponible temporalmente</Badge>;
  }
}

export function DishCard({ dish, tone = 'paper', headingAs = 'h3' }: DishCardProps) {
  const photoUrl = getDishPhotoUrl(dish.photoPath) ?? '/images/dish-placeholder.jpg';
  const isNight = tone === 'night';
  const HeadingTag = headingAs;

  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl border p-4 transition-[border-color,transform] duration-300 ease-[var(--ease-umbral)] ${
        isNight
          ? 'border-paper/15 bg-night-soft text-paper hover:border-brass/50'
          : 'border-ink/12 bg-white text-ink hover:border-ember/40'
      }`}
    >
      <div>
        <div
          className={`relative mb-4 aspect-[4/3] w-full overflow-hidden rounded-t-full rounded-b-lg border ${
            isNight ? 'border-paper/10 bg-night' : 'border-ink/10 bg-paper-warm'
          }`}
        >
          <Image
            src={photoUrl}
            alt={dish.name}
            fill
            loading="lazy"
            placeholder="blur"
            blurDataURL={DISH_BLUR_DATA_URL}
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 30vw"
            className="object-cover transition-transform duration-500 ease-[var(--ease-umbral)] group-hover:scale-[1.03]"
          />
        </div>

        <div className="flex items-start justify-between gap-3">
          <HeadingTag className="heading-6 text-balance">{dish.name}</HeadingTag>
          <span
            className={`title-2 shrink-0 tabular-nums font-semibold ${
              isNight ? 'text-paper' : 'text-ember'
            }`}
          >
            {formatBs(dish.priceBs)}
          </span>
        </div>

        {dish.description ? (
          <p
            className={`mt-2 body-6 ${
              isNight ? 'text-paper/75' : 'text-stone'
            }`}
          >
            {dish.description}
          </p>
        ) : null}
      </div>

      <div className="mt-4 pt-3 border-t border-current/10 flex items-center justify-between gap-2">
        {renderAvailabilityBadge(dish.availability)}
        {dish.isFeatured ? (
          <span
            className={`caption-4 uppercase tracking-[0.14em] ${
              isNight ? 'text-paper/75' : 'text-stone'
            }`}
          >
            Especialidad
          </span>
        ) : null}
      </div>
    </article>
  );
}
