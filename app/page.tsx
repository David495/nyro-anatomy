import Link from "next/link";

const features = [
  {
    number: "01",
    icon: "◉",
    title: "Explore the human body",
    description:
      "Move through anatomical systems, isolate structures, and understand how every part connects.",
    tag: "3D ANATOMY LAB",
  },
  {
    number: "02",
    icon: "⌘",
    title: "Build your anatomy knowledge",
    description:
      "Study with structured lessons, visual explanations, flashcards, and focused revision.",
    tag: "ACTIVE LEARNING",
  },
  {
    number: "03",
    icon: "✳",
    title: "Test what you know",
    description:
      "Practise with CBT-style questions, timed assessments, explanations, and progress tracking.",
    tag: "CBT & ASSESSMENTS",
  },
];

function BrandMark() {
  return (
    <span className="grid h-9 w-9 place-items-center rounded-xl border border-[#55D6D0]/40 bg-[#16B8A6]/10 text-lg font-black text-[#55D6D0]">
      N
    </span>
  );
}

export default function Home() {
  return (
    <main className="site-shell">
      <header className="absolute inset-x-0 top-0 z-20 border-b border-white/10">
        <div className="container flex h-[76px] items-center justify-between">
          <Link href="/" className="flex items-center gap-3" aria-label="Nyro Anatomy home">
            <BrandMark />
            <span className="text-[15px] font-extrabold tracking-tight text-white">
              NYRO <span className="font-medium text-[#55D6D0]">ANATOMY</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex">
            <a className="transition hover:text-[#55D6D0]" href="#features">Features</a>
            <a className="transition hover:text-[#55D6D0]" href="#how-it-works">How it works</a>
            <Link className="transition hover:text-[#55D6D0]" href="/pricing">Pricing</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden px-2 py-2 text-sm font-semibold text-white transition hover:text-[#55D6D0] sm:inline-flex">
              Log in
            </Link>
            <Link href="/register" className="button-primary !min-h-[42px] !px-4 text-xs sm:text-sm">
              Get started <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </header>

      <section className="hero-grid relative overflow-hidden bg-[#101B2D] pb-20 pt-36 text-white sm:pb-28 sm:pt-44">
        <div className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-[#16B8A6]/10 blur-[110px]" />
        <div className="container relative grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="max-w-[650px]">
            <div className="eyebrow">A new way to learn anatomy</div>
            <h1 className="mt-7 text-[clamp(2.8rem,6.5vw,5.5rem)] font-black leading-[0.99] tracking-[-0.065em]">
              Anatomy is more than something you <span className="text-[#55D6D0]">memorise.</span>
            </h1>
            <p className="mt-7 max-w-[540px] text-base leading-8 text-slate-300 sm:text-lg">
              Explore the human body, understand how its structures work together,
              and build the confidence to master anatomy — one discovery at a time.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className="button-primary">
                Start learning <span aria-hidden="true">→</span>
              </Link>
              <a href="#features" className="button-outline">Discover the platform</a>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-400">
              <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#16B8A6]" /> Interactive learning</span>
              <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#16B8A6]" /> Learn at your pace</span>
              <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#16B8A6]" /> Built for students</span>
            </div>
          </div>

          <div className="relative mx-auto flex w-full max-w-[470px] items-center justify-center py-4">
            <div className="anatomy-orbit">
              <span className="orbit-dot one" />
              <span className="orbit-dot two" />
              <span className="orbit-dot three" />
              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="mb-5 grid h-24 w-24 place-items-center rounded-[28px] border border-[#55D6D0]/30 bg-[#16B8A6]/10 text-5xl font-black text-[#55D6D0] shadow-[0_0_70px_rgba(22,184,166,0.16)]">
                  N
                </div>
                <span className="text-[10px] font-bold tracking-[0.3em] text-[#55D6D0]">THE HUMAN BODY</span>
                <span className="mt-2 text-xl font-bold tracking-tight text-white">A world to discover.</span>
                <span className="mt-2 text-xs text-slate-400">Structure · Function · Connection</span>
              </div>
              <div className="absolute -left-3 top-[27%] rounded-lg border border-white/10 bg-[#17263B] px-3 py-2 text-[10px] font-semibold text-slate-200 shadow-xl">01 / EXPLORE</div>
              <div className="absolute -right-5 bottom-[27%] rounded-lg border border-white/10 bg-[#17263B] px-3 py-2 text-[10px] font-semibold text-slate-200 shadow-xl">02 / UNDERSTAND</div>
            </div>
          </div>
        </div>
        <div className="container mt-20 border-t border-white/10 pt-6">
          <p className="text-center text-[10px] font-bold tracking-[0.24em] text-slate-500">
            EXPLORE. UNDERSTAND. MASTER ANATOMY.
          </p>
        </div>
      </section>

      <section id="features" className="bg-[#F4F7FA] py-20 sm:py-28">
        <div className="container">
          <div className="max-w-[620px]">
            <div className="eyebrow">The learning experience</div>
            <h2 className="mt-5 text-3xl font-black tracking-[-0.045em] text-[#101B2D] sm:text-5xl">
              Go beyond the textbook.
            </h2>
            <p className="mt-5 text-base leading-7 text-slate-600">
              A connected anatomy learning experience designed to help you see,
              practise, and retain what you study.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <article key={feature.number} className="feature-card">
                <div className="flex items-center justify-between">
                  <div className="feature-icon text-xl">{feature.icon}</div>
                  <span className="text-xs font-bold tracking-widest text-slate-300">{feature.number}</span>
                </div>
                <p className="mt-7 text-[10px] font-extrabold tracking-[0.16em] text-[#0B9D90]">{feature.tag}</p>
                <h3 className="mt-3 text-xl font-extrabold tracking-tight text-[#101B2D]">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="bg-white py-20 sm:py-24">
        <div className="container grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <div className="eyebrow">Made for real learning</div>
            <h2 className="mt-5 text-3xl font-black leading-tight tracking-[-0.045em] text-[#101B2D] sm:text-4xl">
              Learn it. Visualise it. Remember it.
            </h2>
            <p className="mt-5 text-sm leading-7 text-slate-600">
              Whether you are learning a structure for the first time or preparing
              for an assessment, Nyro Anatomy brings your study tools together.
            </p>
            <Link href="/register" className="button-primary mt-8">
              Create your account <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["01", "Study by system", "Move through anatomy in a clear, structured sequence."],
              ["02", "Practise actively", "Use recall, quizzes, and identification challenges."],
              ["03", "Track your progress", "See your learning activity and areas to improve."],
              ["04", "Keep learning", "A mobile-first experience designed with offline study in mind."],
            ].map(([number, title, description]) => (
              <div key={number} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
                <span className="text-xs font-black tracking-widest text-[#0B9D90]">{number}</span>
                <h3 className="mt-5 font-extrabold text-[#101B2D]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#101B2D] py-16 text-white sm:py-20">
        <div className="container flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-[600px]">
            <div className="eyebrow">Your next discovery starts here</div>
            <h2 className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
              Ready to see anatomy differently?
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              Build a stronger understanding of the human body with a learning
              experience made for curious minds.
            </p>
          </div>
          <Link href="/register" className="button-primary shrink-0">
            Get started <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <footer className="bg-[#0B1422] py-8 text-slate-400">
        <div className="container flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <Link href="/" className="flex items-center gap-3 text-sm font-extrabold tracking-tight text-white">
            <BrandMark /> NYRO ANATOMY
          </Link>
          <p className="text-xs">Explore. Understand. Master Anatomy.</p>
          <p className="text-xs">© {new Date().getFullYear()} Nyro Anatomy.</p>
        </div>
      </footer>
    </main>
  );
}
