import { SearchForm } from '@/features/catalog/SearchForm';
import { t } from '@/lib/i18n';

export default function Home() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t.home.title}</h1>
      <p className="text-muted">{t.home.subtitle}</p>
      <SearchForm />
    </div>
  );
}
