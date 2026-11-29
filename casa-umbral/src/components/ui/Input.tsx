import { forwardRef, useId, type InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    error,
    hint,
    id,
    className = '',
    containerClassName = '',
    required,
    'aria-describedby': ariaDescribedBy,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  const describedBy = [ariaDescribedBy, hintId, errorId]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className={`space-y-1.5 ${containerClassName}`.trim()}>
      <label
        htmlFor={inputId}
        className="block body-4 text-ink"
      >
        <span>{label}</span>
        {required ? (
          <span className="ml-1 text-ember" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      <input
        ref={ref}
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={[
          'w-full min-h-[44px] rounded-lg border bg-white px-4 py-2.5 body-3 text-ink',
          'placeholder:text-stone/70',
          'transition-colors duration-200 ease-[var(--ease-umbral)]',
          'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ember',
          error
            ? 'border-danger focus-visible:outline-danger'
            : 'border-ink/20 hover:border-ink/35',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      />

      {hint && !error ? (
        <p id={hintId} className="caption-2 text-stone">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 caption-2 text-danger"
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            className="h-4 w-4 shrink-0"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="7.5" />
            <path d="M10 6.5v4.2M10 13.3v.3" strokeLinecap="round" />
          </svg>
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
});
