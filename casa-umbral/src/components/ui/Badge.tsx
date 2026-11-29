import type { HTMLAttributes, ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

export const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 caption-3 whitespace-nowrap',
  {
    variants: {
      variant: {
        ok: 'border-ok/30 bg-ok/10 text-ok',
        warn: 'border-warn/35 bg-warn/10 text-warn',
        danger: 'border-danger/30 bg-danger/10 text-danger',
        neutral: 'border-stone/30 bg-stone/10 text-stone',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  }
);

function DefaultVariantIcon({
  variant,
}: {
  variant: NonNullable<VariantProps<typeof badgeVariants>['variant']>;
}) {
  switch (variant) {
    case 'ok':
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          className="h-3.5 w-3.5 shrink-0"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="7.5" />
          <path
            d="M6.7 10.2l2.2 2.2 4.5-4.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'warn':
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          className="h-3.5 w-3.5 shrink-0"
          aria-hidden="true"
        >
          <path d="M10 3.2L2.8 16h14.4L10 3.2z" strokeLinejoin="round" />
          <path d="M10 8v3.8M10 13.9v.2" strokeLinecap="round" />
        </svg>
      );
    case 'danger':
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          className="h-3.5 w-3.5 shrink-0"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="7.5" />
          <path d="M7.2 7.2l5.6 5.6M12.8 7.2l-5.6 5.6" strokeLinecap="round" />
        </svg>
      );
    case 'neutral':
    default:
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          className="h-3.5 w-3.5 shrink-0"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="7.5" />
          <path d="M10 9v4.5M10 6.5v.2" strokeLinecap="round" />
        </svg>
      );
  }
}

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  icon?: ReactNode;
  children: ReactNode;
}

export function Badge({
  variant = 'neutral',
  icon,
  className = '',
  children,
  ...props
}: BadgeProps) {
  const resolvedVariant = variant ?? 'neutral';

  return (
    <span
      className={`${badgeVariants({ variant: resolvedVariant })} ${className}`.trim()}
      {...props}
    >
      {icon ?? <DefaultVariantIcon variant={resolvedVariant} />}
      <span>{children}</span>
    </span>
  );
}
