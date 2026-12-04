import Link from "next/link";

const sections = [
  ["Students & subscriptions", "Manage student accounts, trials, and active plans."],
  ["Anatomy content", "Review and publish anatomy models, lessons, and questions."],
  ["Asset delivery", "Monitor object storage, CDN delivery, and cache performance."],
  ["Platform settings", "Manage administrators, permissions, and platform configuration."],
];

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-[#101B2D] text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="font-black tracking-tight">NYRO <span className="text-[#55D6D0]">ANATOMY</span></Link>
          <span className="rounded-full border border-[#55D6D0]/30 px-3 py-1 text-[10px] font-bold tracking-widest text-[#55D6D0]">ADMIN AREA PREVIEW</span>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs font-extrabold tracking-[0.16em] text-[#55D6D0]">PLATFORM CONTROL</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Admin workspace</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">The control centre for content, students, subscriptions, and asset delivery.</p>
        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          {sections.map(([title, description], index) => (
            <article key={title} className="rounded-2xl border border-white/10 bg-[#17263B] p-6">
              <span className="text-xs font-black tracking-widest text-[#55D6D0]">0{index + 1}</span>
              <h2 className="mt-4 text-lg font-extrabold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
            </article>
          ))}
        </div>
        <p className="mt-8 rounded-xl border border-amber-300/20 bg-amber-300/10 p-4 text-sm leading-6 text-amber-100">Security note: this route is currently a visual scaffold, not a protected admin system. Role checks and server-side authorization must be implemented before production use.</p>
      </div>
    </main>
  );
}
