import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#101B2D] px-5 py-12">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-[#17263B] p-8 text-white shadow-2xl">
        <Link href="/" className="text-xs font-extrabold tracking-[0.16em] text-[#55D6D0]">NYRO ANATOMY</Link>
        <h1 className="mt-8 text-3xl font-black tracking-tight">Welcome back.</h1>
        <p className="mt-2 text-sm leading-6 text-slate-300">Your learning journey is waiting.</p>
        <div className="mt-8 rounded-xl border border-[#55D6D0]/20 bg-[#16B8A6]/10 p-4 text-sm leading-6 text-slate-200">
          Login is part of the next development phase. Your account authentication will be connected securely before this form is enabled.
        </div>
        <Link href="/" className="button-primary mt-7 w-full">Return to home</Link>
        <p className="mt-6 text-center text-xs text-slate-400">New to Nyro? <Link href="/register" className="font-bold text-[#55D6D0]">Create an account</Link></p>
      </section>
    </main>
  );
}
