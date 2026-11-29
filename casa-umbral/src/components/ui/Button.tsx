import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 rounded-lg font-body',
    'transition-[background-color,border-color,color,transform,opacity] duration-300 ease-[var(--ease-umbral)]',
    'active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember',
    'disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none',
  ].join(' '),
  {
    variants: {
      variant: {
        primary: 'bg-ember text-white border border-transparent hover:bg-ember/90',
        secondary:
          'bg-transparent text-ember border border-ember hover:bg-ember/10',
        ghost:
          'bg-transparent text-ink border border-transparent hover:bg-ink/8',
        danger: 'bg-danger text-white border border-transparent hover:bg-danger/90',
      },
      size: {
        sm: 'min-h-[44px] px-4 py-2 button-sm',
        md: 'min-h-[44px] px-5 py-2.5 button-md',
        lg: 'min-h-[48px] px-6 py-3 button-lg',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  loadingText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      className = '',
      variant,
      size,
      loading = false,
      loadingText,
      leftIcon,
      rightIcon,
      disabled,
      type = 'button',
      children,
      ...props
    },
    ref
  ) {
    const isDisabled = Boolean(disabled || loading);

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={`${buttonVariants({ variant, size })} ${className}`.trim()}
        {...props}
      >
        {loading ? (
          <>
            <span
              aria-hidden="true"
              className="inline-flex items-center gap-1"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
              <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse [animation-delay:300ms]" />
            </span>
            <span>{loadingText ?? children}</span>
          </>
        ) : (
          <>
            {leftIcon ? <span className="shrink-0">{leftIcon}</span> : null}
            <span>{children}</span>
            {rightIcon ? <span className="shrink-0">{rightIcon}</span> : null}
          </>
        )}
      </button>
    );
  }
);
