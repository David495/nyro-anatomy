import Link from "next/link";

const quickActions = [
  { href: "/dashboard/lab", number: "01", title: "Enter the anatomy lab", text: "Explore anatomical systems in an interactive 3D workspace.", action: "Open laboratory", icon: "◉" },
  { href: "/dashboard/lessons", number: "02", title: "Continue learning", text: "Build your understanding with focused lessons and revision.", action: "Browse lessons", icon: "▤" },
  { href: "/dashboard/cbt", number: "03", title: "Test your knowledge", text: "Practise with anatomy questions and review explanations.", action: "Start practising", icon: "✳" },
];

export default function DashboardPage() {
  return <>
    <section className="welcome-row">
      <div><span className="eyebrow">YOUR ANATOMY JOURNEY</span><h1>Welcome to your<br /><em>learning space.</em></h1><p>A clearer way to understand the human body starts with one structure at a time.</p></div>
      <div className="welcome-orbit" aria-hidden="true"><span className="orbit-ring ring-one" /><span className="orbit-ring ring-two" /><span className="orbit-core">N</span><span className="orbit-label">ANATOMY<br />IN MOTION</span></div>
    </section>
    <section className="dashboard-section">
      <div className="section-heading"><div><span className="eyebrow">GET STARTED</span><h2>Choose your next move</h2></div><span className="preview-label">LEARNING SPACE</span></div>
      <div className="quick-grid">{quickActions.map((item) => <Link href={item.href} className="quick-card" key={item.number}><div className="quick-card-top"><span>{item.number} / 03</span><span className="quick-icon">{item.icon}</span></div><h3>{item.title}</h3><p>{item.text}</p><span className="quick-action">{item.action} <b>↗</b></span></Link>)}</div>
    </section>
    <section className="dashboard-section lower-grid">
      <div className="panel-card"><div className="section-heading compact"><div><span className="eyebrow">LEARNING PATH</span><h2>Your study roadmap</h2></div><span className="muted-count">01 REGION</span></div><div className="roadmap-item"><span className="roadmap-number">01</span><div><strong>Upper limb anatomy</strong><p>bones · muscles · nerves · vessels</p></div><span className="status-pill">START HERE</span></div><div className="roadmap-note">The upper limb is the first planned learning module. Lessons and verified 3D structures will be published as content is completed.</div></div>
      <div className="panel-card focus-card"><span className="eyebrow">A BETTER WAY TO STUDY</span><h2>Understand the structure.<br /><em>Remember the system.</em></h2><p>Explore, identify, practise, and revisit. Nyro is being built to make anatomy active rather than passive.</p><Link href="/dashboard/lab" className="text-link">Explore the lab <span>↗</span></Link></div>
    </section>
    <p className="demo-disclaimer">This is an early product preview. Learning progress, scores, and student activity are still being connected to live account data.</p>
  </>;
}
