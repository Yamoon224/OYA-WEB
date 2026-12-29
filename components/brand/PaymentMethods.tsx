import { t } from '@/lib/i18n';

/** Official artwork of each brand (see public/images/payments/SOURCES.md), never redrawn. */
const methods = [
  { name: 'Orange Money', file: 'orange-money.webp', size: 'h-11' },
  { name: 'MTN MoMo', file: 'mtn-momo.webp', size: 'h-11' },
  { name: 'Wave', file: 'wave.webp', size: 'h-11' },
  { name: 'Moov Money', file: 'moov-money.webp', size: 'h-11' },
  { name: 'Visa', file: 'visa.svg', size: 'h-4' },
  { name: 'Mastercard', file: 'mastercard.svg', size: 'h-10' },
];

export function PaymentMethods() {
  return (
    <ul aria-label={t.footer.payments} className="flex flex-wrap gap-3">
      {methods.map((method) => (
        <li key={method.name} className="flex size-16 items-center justify-center rounded-xl bg-white p-2 shadow-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/images/payments/${method.file}`}
            alt={method.name}
            className={`${method.size} w-auto rounded-md`}
          />
        </li>
      ))}
    </ul>
  );
}
