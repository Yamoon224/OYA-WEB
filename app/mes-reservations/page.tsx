import { MyBookings } from '@/features/booking/MyBookings';
import { Banner } from '@/features/marketing/Banner';
import { SignedIn } from '@/features/shell/Shell';
import { t } from '@/lib/i18n';

export default function Page() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.nav.bookings}</h1>
      <Banner image="team" title={t.banners.bookings.title} text={t.banners.bookings.text} className="min-h-44" />
      <SignedIn path="/mes-reservations">
        <MyBookings />
      </SignedIn>
    </div>
  );
}
