import Image from "next/image";

import { ThemeToggle } from "@/components/ThemeToggle";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <header className="border-b border-[var(--line)] bg-[var(--bg)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="inline-flex items-center gap-2.5 text-[var(--ink)]">
            <Image
              src="/images/icon_tchadelan.png"
              alt="TchadElan"
              width={24}
              height={24}
              className="h-6 w-6 object-contain"
              priority
            />
            <span className="font-serif-editorial text-base font-bold tracking-tight">
              TchadElan · Console d’administration
            </span>
          </div>

          <ThemeToggle />
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </>
  );
}
