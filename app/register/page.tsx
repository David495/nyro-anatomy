import Link from "next/link";
import { SiteChrome } from "@/components/site-chrome";
import { signUp } from "./actions";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const p = await searchParams;

  return (
    <SiteChrome>
    <main className="grid flex-1 place-items-center px-5 py-12">
      <section className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#17263B] p-7 text-white shadow-2xl sm:p-9">
        <Link href="/" className="text-xs font-extrabold tracking-[0.16em] text-[#55D6D0]">NYRO ANATOMY</Link>
        <h1 className="mt-7 text-3xl font-black">Start your journey.</h1>
        <p className="mt-2 text-sm text-slate-300">Create your student account and explore every learning feature.</p>
        <div className="mt-5 rounded-xl border border-[#55D6D0]/20 bg-[#16B8A6]/10 p-4">
          <p className="text-sm font-bold text-[#b9f5ed]">All learning features are currently free.</p>
          <p className="mt-1 text-xs text-slate-300">Create your account to access the anatomy lab, lessons, quizzes, and more.</p>
        </div>
        {p.error && <p role="alert" className="mt-5 rounded-lg bg-red-400/10 p-3 text-sm text-red-200">{p.error}</p>}
        {p.message && <p role="status" className="mt-5 rounded-lg bg-[#16B8A6]/10 p-3 text-sm text-[#b9f5ed]">{p.message}</p>}
        <form action={signUp} className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold sm:col-span-2">Full name<input name="full_name" required autoComplete="name" className="auth-input" placeholder="Your full name" /></label>
          <label className="grid gap-2 text-sm font-semibold sm:col-span-2">Email<input name="email" type="email" required autoComplete="email" className="auth-input" placeholder="you@example.com" /></label>
          <label className="grid gap-2 text-sm font-semibold sm:col-span-2">Password<input name="password" type="password" required minLength={8} autoComplete="new-password" className="auth-input" placeholder="At least 8 characters" /></label>
          <label className="grid gap-2 text-sm font-semibold sm:col-span-2">University<input name="university" required className="auth-input" placeholder="Your university" /></label>
          <label className="grid gap-2 text-sm font-semibold">Faculty<input name="faculty" required className="auth-input" placeholder="Your faculty" /></label>
          <label className="grid gap-2 text-sm font-semibold">Department<input name="department" required className="auth-input" placeholder="Your department" /></label>
          <label className="grid gap-2 text-sm font-semibold sm:col-span-2">Academic level<select name="academic_level" required defaultValue="" className="auth-input"><option value="" disabled>Select your level</option>{["100", "200", "300", "400", "500", "600", "Postgraduate"].map((v) => <option key={v} value={v}>{v === "Postgraduate" ? v : v + " level"}</option>)}</select></label>
          <p className="text-xs leading-5 text-slate-400 sm:col-span-2">University and department help organise leaderboards and learning communities.</p>
          <button className="button-primary w-full sm:col-span-2" type="submit">Create account →</button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-400">Already registered? <Link href="/login" className="font-bold text-[#55D6D0]">Log in</Link></p>
      </section>
    </main>
  </SiteChrome>
  );
}
