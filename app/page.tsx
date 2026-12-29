import { Featured } from '@/features/catalog/Featured';
import { SearchForm } from '@/features/catalog/SearchForm';
import { t } from '@/lib/i18n';

export default function Home() {
  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold sm:text-3xl">{t.home.title}</h1>
          <p className="text-muted">{t.home.subtitle}</p>
        </div>
        <SearchForm />
      </div>
      <Featured />
      <ul className="grid gap-6 border-t border-muted/20 pt-8 sm:grid-cols-3">
        {t.home.highlights.map((item) => (
          <li key={item.title}>
            <h2 className="font-bold">{item.title}</h2>
            <p className="text-sm text-muted">{item.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
