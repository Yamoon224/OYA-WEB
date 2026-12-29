/** Error monitoring (spec 6.3), loaded only when a Sentry project is configured. */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  void import('@sentry/browser').then((Sentry) => Sentry.init({ dsn }));
}
