'use client';

import Link from 'next/link';
import { createContext, useContext, type ReactNode } from 'react';

const FullPage = createContext(false);

export function FullPageForm({ children }: { children: ReactNode }) {
  return <FullPage value>{children}</FullPage>;
}

/**
 * From one account form to another. Inside a sheet the next form takes its place;
 * from a full page the browser loads the next page, or a sheet would open over this one.
 */
export function AuthLink({ href, replace, children }: { href: string; replace?: boolean; children: ReactNode }) {
  const className = 'font-bold text-accent';

  return useContext(FullPage) ? (
    <a className={className} href={href}>
      {children}
    </a>
  ) : (
    <Link className={className} href={href} replace={replace}>
      {children}
    </Link>
  );
}
