import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-[var(--line)] bg-[var(--bg)]">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div className="max-w-sm">
            <p className="font-serif-editorial text-lg font-bold text-[var(--ink)]">
              TchadElan
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              Plateforme d’orientation 100 % gratuite, neutre et vérifiée pour
              les lycéens tchadiens (Tchad, Afrique et Europe).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:gap-12">
            <div>
              <p className="text-xs font-bold tracking-wider text-[var(--muted)] uppercase">
                Plateforme
              </p>
              <ul className="mt-3 space-y-2 text-[var(--muted)]">
                <li>
                  <Link href="/annuaire" className="hover:text-[var(--ink)]">
                    Annuaire neutre
                  </Link>
                </li>
                <li>
                  <Link href="/neutralite" className="hover:text-[var(--ink)]">
                    Charte de neutralité
                  </Link>
                </li>
                <li>
                  <Link href="/parent-consent" className="hover:text-[var(--ink)]">
                    Validation parentale
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-[var(--ink)]">
                    Back-office Admin
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold tracking-wider text-[var(--muted)] uppercase">
                Cadre légal
              </p>
              <ul className="mt-3 space-y-2 text-[var(--muted)]">
                <li>
                  <Link href="/cgu" className="hover:text-[var(--ink)]">
                    Conditions d’utilisation
                  </Link>
                </li>
                <li>
                  <Link href="/confidentialite" className="hover:text-[var(--ink)]">
                    Confidentialité & Mineurs
                  </Link>
                </li>
                <li>
                  <Link href="/mentions-legales" className="hover:text-[var(--ink)]">
                    Mentions légales
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[var(--line)] pt-6 text-xs text-[var(--muted)]">
          © {new Date().getFullYear()} TchadElan. Service d’orientation neutre et
          indépendant — aucun classement sponsorisé.
        </div>
      </div>
    </footer>
  );
}
