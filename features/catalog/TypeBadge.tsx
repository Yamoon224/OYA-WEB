import { t } from '@/lib/i18n';

/** One colour per kind of resource; an unknown kind keeps its own name, in grey. */
const styles: Record<string, string> = {
  room: 'bg-secondary/10 text-secondary',
  office: 'bg-info/10 text-info',
  studio: 'bg-highlight/10 text-highlight',
  apartment: 'bg-accent/10 text-accent',
};

export const typeLabel = (type: string): string => (t.types as Record<string, string>)[type] ?? type;

export function TypeBadge({ type, className = '' }: { type: string; className?: string }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-3 py-0.5 text-sm font-medium ${styles[type] ?? 'bg-surface text-muted'} ${className}`}
    >
      {typeLabel(type)}
    </span>
  );
}
