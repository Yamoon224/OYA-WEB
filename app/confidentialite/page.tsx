import { t } from '@/lib/i18n';

export default function Page() {
  return (
    <article className="space-y-3">
      <h1 className="text-2xl font-bold">{t.legal.privacy}</h1>
      <p>{t.legal.collected}</p>
      <p>{t.legal.rights}</p>
      <p>{t.legal.toComplete}</p>
    </article>
  );
}
