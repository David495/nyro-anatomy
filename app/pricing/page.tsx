import Link from "next/link";

const freeFeatures = [
  "Bone and skeletal anatomy",
  "Assembled muscle layer",
  "Veins and vessels",
  "Student and institution leaderboards",
];

const proFeatures = [
  "Everything in Free",
  "Separate and isolate individual muscles",
  "Add muscles one by one",
  "Detailed muscle-by-muscle exploration",
];

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-[#F4F7FA]">
      <header className="border-b border-slate-200 bg-white"><div className="container flex h-16 items-center justify-between"><Link href="/" className="font-black text-[#101B2D]">NYRO <span className="text-[#0B9D90]">ANATOMY</span></Link><Link href="/" className="text-sm font-semibold text-slate-500">Home</Link></div></header>
      <section className="container py-16 text-center">
        <p className="text-xs font-extrabold tracking-[0.18em] text-[#0B9D90]">SIMPLE STUDENT PRICING</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-[#101B2D]">Learn anatomy your way.</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600">Start free and keep learning. Try all Pro features for 30 days, then your account automatically returns to Free unless you subscribe.</p>
        <div className="mx-auto mt-10 grid max-w-4xl gap-5 text-left md:grid-cols-2">
          <article className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <p className="text-sm font-extrabold tracking-widest text-slate-500">FREE</p>
            <p className="mt-3 text-5xl font-black tracking-tight text-[#101B2D]">₦0</p>
            <p className="mt-2 text-sm text-slate-600">Core anatomy learning, always free.</p>
            <ul className="mt-7 grid gap-3 text-sm text-slate-700">{freeFeatures.map((feature) => <li key={feature} className="flex gap-3"><span className="font-black text-[#0B9D90]">✓</span>{feature}</li>)}</ul>
            <Link href="/register" className="mt-8 inline-flex w-full justify-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-[#101B2D]">Create a free account</Link>
          </article>
          <article className="rounded-3xl border-2 border-[#16B8A6] bg-[#101B2D] p-8 text-white shadow-xl">
            <p className="text-sm font-extrabold tracking-widest text-[#55D6D0]">PRO</p>
            <p className="mt-3 text-5xl font-black tracking-tight">₦1,000<span className="text-base font-semibold text-slate-400"> / month</span></p>
            <p className="mt-2 text-sm text-slate-300">For deeper, structure-by-structure exploration.</p>
            <div className="mt-5 rounded-xl bg-[#16B8A6]/10 p-3 text-sm font-bold text-[#9ef2e7]">First 30 days free for every new student</div>
            <ul className="mt-7 grid gap-3 text-sm text-slate-200">{proFeatures.map((feature) => <li key={feature} className="flex gap-3"><span className="font-black text-[#55D6D0]">✓</span>{feature}</li>)}</ul>
            <Link href="/register" className="button-primary mt-8 inline-flex w-full justify-center">Start your 30-day Pro trial</Link>
          </article>
        </div>
        <p className="mx-auto mt-7 max-w-2xl text-xs leading-6 text-slate-500">No automatic deductions. When your trial ends, you move to Free and keep your account and learning progress. Subscribe only when you choose. Payment activation will be enabled before Pro subscriptions launch.</p>
      </section>
    </main>
  );
}
