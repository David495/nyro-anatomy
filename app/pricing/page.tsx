import Link from "next/link";

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-[#F4F7FA]">
      <header className="border-b border-slate-200 bg-white"><div className="container flex h-16 items-center justify-between"><Link href="/" className="font-black text-[#101B2D]">NYRO <span className="text-[#0B9D90]">ANATOMY</span></Link><Link href="/" className="text-sm font-semibold text-slate-500">Home</Link></div></header>
      <section className="container py-20 text-center">
        <p className="text-xs font-extrabold tracking-[0.18em] text-[#0B9D90]">SIMPLE STUDENT PRICING</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-[#101B2D]">Start learning. Then keep growing.</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600">Every new student gets 30 days of access to explore Nyro Anatomy before choosing a monthly plan.</p>
        <div className="mx-auto mt-10 max-w-sm rounded-3xl border border-slate-200 bg-white p-8 text-left shadow-sm">
          <p className="text-sm font-bold text-slate-500">MONTHLY ACCESS</p>
          <p className="mt-3 text-5xl font-black tracking-tight text-[#101B2D]">₦1,000<span className="text-base font-semibold text-slate-400"> / month</span></p>
          <p className="mt-3 text-sm leading-6 text-slate-600">30-day free trial for new accounts. No automatic deductions; subscribe when you are ready.</p>
          <Link href="/register" className="button-primary mt-7 w-full">Start your 30-day trial</Link>
          <p className="mt-4 text-center text-xs text-slate-400">Pricing and payment activation are subject to final launch configuration.</p>
        </div>
      </section>
    </main>
  );
}
