import Link from "next/link";

const items = [
  ["Anatomy laboratory", "Explore structures in 3D", "/anatomy/lab"],
  ["Lessons", "Continue structured learning", "/lessons"],
  ["CBT practice", "Test your understanding", "/cbt"],
  ["Flashcards", "Revise key concepts", "/flashcards"],
];

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#F4F7FA]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="font-black tracking-tight text-[#101B2D]">NYRO <span className="text-[#0B9D90]">ANATOMY</span></Link>
          <Link href="/" className="text-sm font-semibold text-slate-500 hover:text-[#0B9D90]">Home</Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs font-extrabold tracking-[0.16em] text-[#0B9D90]">STUDENT SPACE</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-[#101B2D]">Your learning dashboard</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">Your study space is taking shape. Choose a learning area to preview what is coming.</p>
        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          {items.map(([title, description, href]) => (
            <Link key={title} href={href} className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
              <span className="text-xs font-black tracking-widest text-[#0B9D90]">LEARNING AREA</span>
              <h2 className="mt-4 text-xl font-extrabold text-[#101B2D]">{title}</h2>
              <p className="mt-2 text-sm text-slate-500">{description}</p>
              <span className="mt-6 inline-flex text-sm font-bold text-[#0B9D90]">Explore area →</span>
            </Link>
          ))}
        </div>
        <p className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Preview only: student accounts, saved progress, and protected access will be connected with the backend phase.</p>
      </div>
    </main>
  );
}
