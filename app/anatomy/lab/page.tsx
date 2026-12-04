import Link from "next/link";

export default function AnatomyLabPage() {
  return (
    <main className="min-h-screen bg-[#101B2D] text-white">
      <header className="border-b border-white/10"><div className="container flex h-16 items-center justify-between"><Link href="/" className="font-black">NYRO <span className="text-[#55D6D0]">ANATOMY</span></Link><Link href="/dashboard" className="text-sm text-slate-300">Dashboard</Link></div></header>
      <section className="container py-16">
        <p className="text-xs font-extrabold tracking-[0.18em] text-[#55D6D0]">3D HUMAN ANATOMY LABORATORY</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight">Explore the human body.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">The interactive 3D viewer is planned for this space. It will support selectable anatomical structures, hide and isolate controls, layer visibility, labels, and guided exploration.</p>
        <div className="mt-10 grid min-h-[360px] place-items-center rounded-3xl border border-[#55D6D0]/20 bg-[radial-gradient(circle_at_center,rgba(22,184,166,0.13),transparent_55%),#17263B] p-8 text-center">
          <div><div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl border border-[#55D6D0]/30 text-4xl font-black text-[#55D6D0]">N</div><h2 className="mt-6 text-xl font-bold">The anatomy lab is being built.</h2><p className="mt-2 max-w-md text-sm leading-6 text-slate-400">No placeholder model is being presented as an accurate anatomical resource.</p></div>
        </div>
      </section>
    </main>
  );
}
