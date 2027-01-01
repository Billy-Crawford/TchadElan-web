import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-[var(--line)] bg-[var(--surface-subtle)]/70">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <div className="inline-flex items-center gap-2.5">
              <Image
                src="/images/icon_tchadelan.png"
                alt="TchadElan"
                width={24}
                height={24}
                className="h-6 w-6 object-contain"
              />
              <p className="font-serif-editorial text-xl font-bold text-[var(--ink)]">
                TchadElan
              </p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              Plateforme d’orientation 100 % gratuite, neutre et vérifiée pour
              les lycéens tchadiens de la Seconde à la Terminale (Tchad, Afrique
              et Europe).
            </p>
            <p className="mt-4 text-xs font-medium text-[var(--sage)]">
              Zéro classement sponsorisé · Protection stricte des mineurs
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm sm:gap-14">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink)]">
                Plateforme
              </p>
              <ul className="mt-3.5 space-y-2.5 text-[var(--muted)]">
                <li>
                  <Link href="/annuaire" className="hover:text-[var(--cobalt)]">
                    Annuaire neutre
                  </Link>
                </li>
                <li>
                  <Link href="/neutralite" className="hover:text-[var(--cobalt)]">
                    Charte de neutralité
                  </Link>
                </li>
                <li>
                  <Link
                    href="/parent-consent"
                    className="hover:text-[var(--cobalt)]"
                  >
                    Validation parentale
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink)]">
                Cadre légal
              </p>
              <ul className="mt-3.5 space-y-2.5 text-[var(--muted)]">
                <li>
                  <Link href="/cgu" className="hover:text-[var(--cobalt)]">
                    Conditions d’utilisation
                  </Link>
                </li>
                <li>
                  <Link
                    href="/confidentialite"
                    className="hover:text-[var(--cobalt)]"
                  >
                    Confidentialité &amp; Mineurs
                  </Link>
                </li>
                <li>
                  <Link
                    href="/mentions-legales"
                    className="hover:text-[var(--cobalt)]"
                  >
                    Mentions légales
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--line)] pt-6 text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} TchadElan. Tous droits réservés.
          </span>
          <span>
            Informations fournies à titre indicatif — sans garantie d’admission
            ni d’emploi.
          </span>
        </div>
      </div>
    </footer>
  );
}
