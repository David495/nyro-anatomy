import Link from "next/link";

function BrandMark() {
  return (
    <span className="grid h-9 w-9 place-items-center rounded-xl border border-[#55D6D0]/40 bg-[#16B8A6]/10 text-lg font-black text-[#55D6D0]">
      N
    </span>
  );
}

export function SiteHeader() {
  return (
    <header className="relative z-20 border-b border-white/10 bg-[#101B2D] text-white">
      <div className="container flex h-[72px] items-center justify-between">
        <Link href="/" className="flex items-center gap-3" aria-label="Nyro Anatomy home">
          <BrandMark />
          <span className="text-[15px] font-extrabold tracking-tight">
            NYRO <span className="font-medium text-[#55D6D0]">ANATOMY</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex" aria-label="Main navigation">
          <Link className="transition hover:text-[#55D6D0]" href="/#features">Features</Link>
          <Link className="transition hover:text-[#55D6D0]" href="/#how-it-works">How it works</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/login" className="px-2 py-2 text-sm font-semibold text-white transition hover:text-[#55D6D0]">
            Log in
          </Link>
          <Link href="/register" className="button-primary !min-h-[42px] !px-4 text-xs sm:text-sm">
            Get started <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#0B1422] py-7 text-slate-400">
      <div className="container flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <Link href="/" className="flex items-center gap-3 text-sm font-extrabold tracking-tight text-white">
          <BrandMark />
          NYRO ANATOMY
        </Link>
        <p className="text-xs">Explore. Understand. Master Anatomy.</p>
        <p className="text-xs">© {new Date().getFullYear()} Nyro Anatomy.</p>
      </div>
    </footer>
  );
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#101B2D]">
      <SiteHeader />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
    </div>
  );
}
