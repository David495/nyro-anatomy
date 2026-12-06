import Link from "next/link";
import { SiteChrome } from "@/components/site-chrome";
import { updatePassword } from "./actions";
export default async function UpdatePasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
 const p=await searchParams;
 return <SiteChrome>
    <main className="grid flex-1 place-items-center px-5 py-12"><section className="w-full max-w-md rounded-2xl border border-white/10 bg-[#17263B] p-8 text-white shadow-2xl"><Link href="/" className="text-xs font-extrabold tracking-[0.16em] text-[#55D6D0]">NYRO ANATOMY</Link><h1 className="mt-8 text-3xl font-black">Choose a new password.</h1>{p.error&&<p role="alert" className="mt-5 rounded-lg bg-red-400/10 p-3 text-sm text-red-200">{p.error}</p>}<form action={updatePassword} className="mt-7 grid gap-4"><label className="grid gap-2 text-sm font-semibold">New password<input name="password" type="password" minLength={8} required className="auth-input"/></label><button className="button-primary w-full" type="submit">Update password</button></form></section></main>
  </SiteChrome>;
}