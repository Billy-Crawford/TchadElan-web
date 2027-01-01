"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/annuaire", label: "Annuaire" },
  { href: "/neutralite", label: "Neutralité" },
  { href: "/confidentialite", label: "Mineurs & Données" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-3 text-[var(--ink)]"
        >
          <Image
            src="/images/icon_tchadelan.png"
            alt="TchadElan"
            width={28}
            height={28}
            className="h-7 w-7 object-contain"
            priority
          />
          <span className="flex flex-col leading-none">
            <span className="font-serif-editorial text-xl font-bold tracking-tight">
              TchadElan
            </span>
            <span className="mt-0.5 hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)] sm:inline">
              Orientation · Tchad
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-7 text-sm font-medium md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1 transition-colors ${
                  active
                    ? "font-semibold text-[var(--ink)] after:absolute after:inset-x-0 after:-bottom-[15px] after:h-[2px] after:bg-[var(--cobalt)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/annuaire"
            className="hidden h-9 items-center justify-center rounded-full bg-[var(--cobalt)] px-4 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:inline-flex"
          >
            Explorer l’annuaire
          </Link>
        </div>
      </div>

      {/* Navigation mobile compacte */}
      <nav
        aria-label="Navigation mobile"
        className="flex items-center gap-5 overflow-x-auto border-t border-[var(--line)] px-5 py-2.5 text-xs font-medium md:hidden"
      >
        {NAV_LINKS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap transition-colors ${
                active
                  ? "font-semibold text-[var(--cobalt)]"
                  : "text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
