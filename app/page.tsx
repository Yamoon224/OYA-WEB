import { Featured } from '@/features/catalog/Featured';
import { SearchForm } from '@/features/catalog/SearchForm';
import { Categories, Establishments, Faq, HowItWorks, Offers } from '@/features/home/Sections';
import { Banner } from '@/features/marketing/Banner';
import { Icon } from '@/components/ui/Icon';
import { t } from '@/lib/i18n';

export default function Home() {
  return (
    <div className="space-y-14">
      <div className="relative isolate z-20 rounded-3xl shadow-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hero.webp" alt="" className="absolute inset-0 -z-10 h-full w-full rounded-3xl object-cover" />
        <div className="space-y-8 rounded-3xl bg-black/55 px-4 py-12 sm:py-20">
          <div className="text-center text-white">
            <h1 className="text-3xl font-bold sm:text-5xl">{t.home.title}</h1>
            <p className="mt-3 text-lg">{t.home.subtitle}</p>
          </div>
          <SearchForm />
        </div>
      </div>
      <Categories />
      <Featured />
      <Offers />
      <HowItWorks />
      <Banner
        image="stay"
        wide
        title={t.banners.stay.title}
        text={t.banners.stay.text}
        action={{ label: t.banners.stay.action, href: '/ressources?type=apartment' }}
        className="min-h-72"
      />
      <Establishments />
      <ul className="grid gap-4 sm:grid-cols-3">
        {t.home.highlights.map((item, index) => (
          <li
            key={item.title}
            className={`rounded-2xl p-5 shadow-card ${['bg-secondary/10', 'bg-highlight/10', 'bg-info/10'][index]}`}
          >
            <Icon
              name={(['wallet', 'refresh', 'mail'] as const)[index] ?? 'check'}
              className="mb-2 size-7 text-accent"
            />
            <h2 className="font-bold">{item.title}</h2>
            <p className="text-sm">{item.text}</p>
          </li>
        ))}
      </ul>
      <Faq />
      <Banner
        image="team"
        wide
        title={t.banners.account.title}
        text={t.banners.account.text}
        action={{ label: t.banners.account.action, href: '/inscription' }}
        className="min-h-60"
      />
    </div>
  );
}
