import Link from "next/link";
import { SiteChrome } from "@/components/site-chrome";
import { requestPasswordReset } from "./actions";
export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
 const p=await searchParams;
 return <SiteChrome>
    <main className="grid flex-1 place-items-center px-5 py-12"><section className="w-full max-w-md rounded-2xl border border-white/10 bg-[#17263B] p-8 text-white shadow-2xl"><Link href="/" className="text-xs font-extrabold tracking-[0.16em] text-[#55D6D0]">NYRO ANATOMY</Link><h1 className="mt-8 text-3xl font-black">Reset your password.</h1><p className="mt-2 text-sm text-slate-300">We'll send a reset link if an account matches that email.</p>{p.error&&<p role="alert" className="mt-5 rounded-lg bg-red-400/10 p-3 text-sm text-red-200">{p.error}</p>}{p.message&&<p role="status" className="mt-5 rounded-lg bg-[#16B8A6]/10 p-3 text-sm text-[#b9f5ed]">{p.message}</p>}<form action={requestPasswordReset} className="mt-7 grid gap-4"><label className="grid gap-2 text-sm font-semibold">Email<input name="email" type="email" required className="auth-input" placeholder="you@example.com"/></label><button className="button-primary w-full" type="submit">Send reset link</button></form><p className="mt-6 text-center text-xs text-slate-400"><Link href="/login" className="font-bold text-[#55D6D0]">Back to login</Link></p></section></main>
  </SiteChrome>;
}