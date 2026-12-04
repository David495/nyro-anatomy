import Link from "next/link";

export default function FlashcardsPage() {
  return <main className="min-h-screen bg-[#F4F7FA]"><header className="border-b border-slate-200 bg-white"><div className="container flex h-16 items-center justify-between"><Link href="/" className="font-black text-[#101B2D]">NYRO <span className="text-[#0B9D90]">ANATOMY</span></Link><Link href="/dashboard" className="text-sm font-semibold text-slate-500">Dashboard</Link></div></header><section className="container py-16"><p className="text-xs font-extrabold tracking-widest text-[#0B9D90]">ACTIVE RECALL</p><h1 className="mt-3 text-4xl font-black text-[#101B2D]">Flashcards</h1><p className="mt-4 max-w-xl text-sm leading-7 text-slate-600">Build long-term recall with anatomy flashcards and spaced repetition.</p><div className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 text-sm text-slate-600">Your decks, review schedule, and saved cards will be available here in a later phase.</div></section></main>;
}
