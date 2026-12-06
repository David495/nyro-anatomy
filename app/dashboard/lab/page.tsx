import Link from "next/link";

const systems = [
  { number: "01", name: "Skeletal system", description: "Bones, landmarks, joints and articulations", status: "AVAILABLE IN PROTOTYPE" },
  { number: "02", name: "Muscular system", description: "Muscle groups, attachments, actions and innervation", status: "EXPANDING" },
  { number: "03", name: "Nervous system", description: "Nerves, plexuses and pathways", status: "PLANNED" },
  { number: "04", name: "Cardiovascular system", description: "Arteries, veins and blood supply", status: "PLANNED" },
  { number: "05", name: "Organs and viscera", description: "Organ location, structure and relationships", status: "PLANNED" },
];

export default function AnatomyLabPage() {
  return (
    <section className="inner-page">
      <Link href="/dashboard" className="back-link">← Dashboard</Link>
      <span className="eyebrow">INTERACTIVE LEARNING / 3D WORKSPACE</span>
      <h1>3D Anatomy <em>Laboratory.</em></h1>
      <p className="inner-intro">Explore anatomical structures in three dimensions, isolate what you want to study, and build a clearer picture of how the human body fits together. All current learning tools are open while Nyro is in its free launch phase.</p>

      <div className="notice-panel">
        <strong>Start exploring the interactive model.</strong>
        <p>Rotate and zoom the model, select structures, toggle anatomical layers, and experiment with the drag-and-drop muscle assembly prototype.</p>
        <Link href="/lab-3d" className="button-primary mt-4 inline-flex">Open 3D anatomy viewer ↗</Link>
      </div>

      <div className="lab-mode-grid mt-7">
        <article className="lab-mode-card explore-mode">
          <span className="mode-index">MODE 01</span>
          <div className="lab-illustration"><span className="body-shape">◉</span><span className="axis axis-a"/><span className="axis axis-b"/></div>
          <h2>Explore & dissect</h2>
          <p>Rotate the model, select a structure, isolate it, and learn its anatomical relationships.</p>
          <Link href="/lab-3d" className="text-link mt-4 inline-flex">Explore the model <span>↗</span></Link>
        </article>
        <article className="lab-mode-card build-mode">
          <span className="mode-index">MODE 02</span>
          <div className="lab-illustration build-illustration"><span className="body-shape">✣</span><span className="axis axis-a"/><span className="axis axis-b"/></div>
          <h2>Build a human</h2>
          <p>Start with the skeleton and add muscles individually to understand where each structure belongs.</p>
          <span className="coming-soon">ASSEMBLY EXPERIENCE EXPANDING</span>
        </article>
      </div>

      <div className="panel-card mt-8">
        <div className="section-heading compact"><div><span className="eyebrow">ANATOMICAL SYSTEMS</span><h2>Explore by system</h2></div><span className="muted-count">LEARNING ROADMAP</span></div>
        <div className="grid gap-3 sm:grid-cols-2">
          {systems.map((system) => <article key={system.number} className="rounded-xl border border-slate-200/10 p-4">
            <div className="flex items-center justify-between gap-3"><span className="text-xs font-black tracking-widest text-[#55D6D0]">{system.number}</span><span className="text-[10px] font-bold tracking-wide text-emerald-400">{system.status}</span></div>
            <h3 className="mt-3 text-sm font-bold">{system.name}</h3>
            <p className="mt-2 text-xs leading-5 opacity-70">{system.description}</p>
          </article>)}
        </div>
      </div>

      <div className="notice-panel mt-6">
        <strong>Built for active recall.</strong>
        <p>Nyro's next learning tools will connect the 3D model to bone identification quizzes, muscle origin and insertion challenges, nerve tracing, clinical correlations, saved views and progress tracking. Anatomical content will be reviewed before being treated as authoritative study material.</p>
        <Link href="/dashboard/cbt" className="text-link mt-3 inline-flex">Try anatomy practice <span>↗</span></Link>
      </div>
    </section>
  );
}
