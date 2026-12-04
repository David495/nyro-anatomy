import Link from "next/link";

const navigation = [
  { href: "/dashboard", label: "Overview", icon: "⌂" },
  { href: "/dashboard/lab", label: "3D Anatomy Lab", icon: "◉" },
  { href: "/dashboard/lessons", label: "Lessons", icon: "▤" },
  { href: "/dashboard/cbt", label: "CBT practice", icon: "✳" },
  { href: "/dashboard/leaderboard", label: "Leaderboard", icon: "↗" },
];

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="workspace">
      <aside className="workspace-sidebar">
        <Link className="workspace-brand" href="/">
          <span className="brand-mark">N</span>
          <span><strong>nyro</strong><small>ANATOMY</small></span>
        </Link>
        <div className="sidebar-label">LEARNING SPACE</div>
        <nav className="workspace-nav" aria-label="Student navigation">
          {navigation.map((item) => (
            <Link className="workspace-nav-link" href={item.href} key={item.href}>
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>{item.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="trial-card">
            <span className="trial-dot" />
            <strong>30-day free access</strong>
            <p>Your learning journey starts here. Trial status will appear once you create an account.</p>
            <Link href="/#pricing">View plans <span aria-hidden="true">↗</span></Link>
          </div>
          <Link className="workspace-nav-link" href="/dashboard/profile"><span className="nav-icon">◎</span>My profile</Link>
          <Link className="workspace-nav-link" href="/"><span className="nav-icon">↩</span>Back to website</Link>
        </div>
      </aside>
      <main className="workspace-main">
        <header className="workspace-topbar">
          <div><span className="topbar-kicker">NYRO ANATOMY / STUDENT</span><strong>Your learning space</strong></div>
          <Link className="avatar-link" href="/dashboard/profile" aria-label="Open profile">DN</Link>
        </header>
        <div className="workspace-content">{children}</div>
      </main>
    </div>
  );
}
