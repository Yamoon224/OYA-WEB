import { MyBookings } from '@/features/booking/MyBookings';
import { SignedIn } from '@/features/shell/Shell';
import { t } from '@/lib/i18n';

export default function Page() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.nav.bookings}</h1>
      <SignedIn path="/mes-reservations">
        <MyBookings />
      </SignedIn>
    </div>
  );
}
