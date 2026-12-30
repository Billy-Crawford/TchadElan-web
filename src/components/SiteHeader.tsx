import Image from "next/image";
import Link from "next/link";

import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/annuaire", label: "Annuaire" },
  { href: "/neutralite", label: "Neutralité" },
  { href: "/confidentialite", label: "Mineurs & Données" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-[var(--ink)]"
        >
          <Image
            src="/images/icon_tchadelan.png"
            alt="TchadElan"
            width={26}
            height={26}
            className="h-6 w-6 object-contain"
            priority
          />
          <span className="font-serif-editorial text-lg font-bold tracking-tight">
            TchadElan
          </span>
        </Link>

        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-6 text-sm font-medium text-[var(--muted)] md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-[var(--ink)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/admin"
            className="inline-flex h-9 items-center justify-center rounded-full bg-[var(--ink)] px-3.5 text-xs font-semibold text-[var(--bg)] transition-opacity hover:opacity-90"
          >
            Admin
          </Link>
        </div>
      </div>

      {/* Navigation mobile compacte */}
      <nav
        aria-label="Navigation mobile"
        className="flex items-center gap-5 overflow-x-auto border-t border-[var(--line)] px-5 py-2 text-xs font-medium text-[var(--muted)] md:hidden"
      >
        {NAV_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="whitespace-nowrap transition-colors hover:text-[var(--ink)]"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
