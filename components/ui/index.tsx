'use client';

import {
  useId,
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
  `inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]}`;

export function Button({
  variant,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={`${buttonClass(variant)} ${className}`} {...props} />;
}

const control = 'min-h-11 w-full rounded-md border border-muted/60 bg-background px-3 py-2';

export function Field({
  label,
  error,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      <input
        id={id}
        className={control}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-help` : undefined}
        {...props}
      />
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
  return <div className={`rounded-lg border border-muted/30 bg-surface p-4 ${className}`}>{children}</div>;
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success'; children: ReactNode }) {
  const color = tone === 'error' ? 'border-danger' : 'border-accent';
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-md border-l-4 bg-surface p-3 ${color}`}>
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
