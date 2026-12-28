import { Profile } from '@/features/profile/Profile';
import { SignedIn } from '@/features/shell/Shell';

export default function Page() {
  return (
    <SignedIn path="/profil">
      <Profile />
    </SignedIn>
  );
}
