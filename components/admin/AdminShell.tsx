import Link from 'next/link';
import { signOut } from '@/app/admin/login/actions';
import { SITE_NAME } from '@/lib/site';

const NAV = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/ready-stock', label: 'Ready stock' },
  { href: '/admin/products', label: 'Pre-order products' },
];

const navLink =
  'inline-flex min-h-[44px] items-center whitespace-nowrap text-sm font-medium transition-colors hover:text-dusk';

export default function AdminShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-mist">
      <header className="border-b border-midnight bg-mist">
        <div className="mx-auto flex min-h-[56px] max-w-[1100px] items-center justify-between gap-3 px-4 sm:min-h-[64px] sm:gap-6 sm:px-6">
          <div className="flex min-w-0 items-center gap-8">
            <Link href="/admin" className="min-w-0 truncate font-serif text-base font-medium sm:text-lg">
              {SITE_NAME} <span className="font-sans text-xs text-steel">Admin</span>
            </Link>
            <nav className="hidden gap-6 sm:flex" aria-label="Admin">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className={navLink}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex flex-none items-center gap-2 text-sm sm:gap-4">
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-[44px] items-center whitespace-nowrap px-1 text-steel hover:text-midnight"
            >
              View site
            </Link>
            <span className="hidden text-steel md:inline">{email}</span>
            <form action={signOut}>
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center whitespace-nowrap border border-midnight px-3 text-xs font-semibold transition-colors hover:bg-deep hover:text-mist"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
        <nav
          className="flex gap-5 overflow-x-auto border-t border-silver px-4 sm:hidden"
          aria-label="Admin sections"
        >
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={navLink}>
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
