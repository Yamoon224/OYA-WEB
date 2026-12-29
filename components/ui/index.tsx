'use client';

import {
  useId,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react';
import { t } from '@/lib/i18n';

type Variant = 'primary' | 'secondary' | 'danger';

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-on-accent hover:brightness-110',
  secondary: 'border border-muted/50 bg-transparent text-text',
  danger: 'bg-danger text-background',
};

/** Touch targets are at least 44 px high (spec 5.1). */
export const buttonClass = (variant: Variant = 'primary') =>
  `inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]}`;

export function Button({
  variant,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={`${buttonClass(variant)} ${className}`} {...props} />;
}

const control = 'min-h-12 w-full rounded-xl border border-muted/50 bg-background px-4 py-2 focus:border-accent';

function Eye({ crossed }: { crossed: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
      {crossed && <path d="M4 4l16 16" />}
    </svg>
  );
}

export function Field({
  label,
  error,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const secret = props.type === 'password';
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          className={`${control} ${secret ? 'pr-12' : ''}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-help` : undefined}
          {...props}
          type={secret && shown ? 'text' : props.type}
        />
        {secret && (
          <button
            type="button"
            className="absolute top-1/2 right-0 flex size-11 -translate-y-1/2 items-center justify-center text-muted hover:text-text"
            aria-label={shown ? t.common.hidePassword : t.common.showPassword}
            aria-pressed={shown}
            onClick={() => setShown(!shown)}
          >
            <Eye crossed={shown} />
          </button>
        )}
      </div>
      {(error || hint) && (
        <p id={`${id}-help`} className={`text-sm ${error ? 'text-danger' : 'text-muted'}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export function Select({ label, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      <select id={id} className={control} {...props}>
        {children}
      </select>
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-muted/30 bg-surface p-4 shadow-card ${className}`}>{children}</div>;
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success'; children: ReactNode }) {
  const color = tone === 'error' ? 'border-danger' : 'border-accent';
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-md border-l-4 bg-surface p-3 shadow-card ${color}`}
    >
      {children}
    </div>
  );
}

export function Loading() {
  return (
    <p role="status" className="py-8 text-center text-muted">
      {t.common.loading}
    </p>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="py-8 text-center text-muted">{children}</p>;
}

export function Failure({ error, retry }: { error: Error; retry?: () => void }) {
  return (
    <Notice tone="error">
      <p>{error.message}</p>
      {retry && (
        <Button variant="secondary" className="mt-2" onClick={retry}>
          {t.common.retry}
        </Button>
      )}
    </Notice>
  );
}
