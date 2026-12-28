import { Confirmation } from '@/features/booking/Confirmation';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <Confirmation id={Number(id)} />;
}
