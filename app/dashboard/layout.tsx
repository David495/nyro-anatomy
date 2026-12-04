import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getEffectivePlan } from "@/lib/plans";

const navigation = [
  { href: "/dashboard", label: "Overview", icon: "⌂" },
  { href: "/dashboard/lab", label: "3D Anatomy Lab", icon: "◉" },
  { href: "/dashboard/lessons", label: "Lessons", icon: "▤" },
  { href: "/dashboard/cbt", label: "CBT practice", icon: "✳" },
  { href: "/dashboard/leaderboard", label: "Leaderboard", icon: "↗" },
];

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, trial_ends_at, subscription_status, subscription_ends_at")
    .eq("id", claims.sub)
    .maybeSingle();

  const name = profile?.full_name || String(claims.user_metadata?.full_name || "Student");
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part: string) => part[0]).join("").toUpperCase() || "NA";
  const plan = getEffectivePlan(profile);
  const trialEnd = profile?.trial_ends_at ? new Date(profile.trial_ends_at) : null;
  const trialDays = trialEnd ? Math.max(0, Math.ceil((trialEnd.getTime() - Date.now()) / 86400000)) : 0;
  const paidAccess = plan === "pro" && profile?.subscription_status === "active";
  const accessLabel = paidAccess ? "Pro subscription active" : plan === "pro" ? `${trialDays} days left in Pro trial` : "Free plan";

  return (
    <div className="workspace">
      <aside className="workspace-sidebar">
        <Link className="workspace-brand" href="/"><span className="brand-mark">N</span><span><strong>nyro</strong><small>ANATOMY</small></span></Link>
        <div className="sidebar-label">LEARNING SPACE</div>
        <nav className="workspace-nav" aria-label="Student navigation">
          {navigation.map((item) => <Link className="workspace-nav-link" href={item.href} key={item.href}><span className="nav-icon" aria-hidden="true">{item.icon}</span>{item.label}</Link>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="trial-card"><span className="trial-dot" /><strong>{accessLabel}</strong><p>{plan === "pro" ? paidAccess ? "Your Pro subscription is active." : "You are enjoying your 30-day Pro trial. After it ends, your account automatically moves to Free unless you subscribe." : "You are on the Free plan. Your account and learning progress remain available. Upgrade whenever you want individual muscle isolation."}</p><Link href="/pricing">{plan === "pro" ? "Manage plans" : "Explore Pro"} <span aria-hidden="true">↗</span></Link></div>
          <Link className="workspace-nav-link" href="/dashboard/profile"><span className="nav-icon">◎</span>My profile</Link>
          <form action="/auth/signout" method="post"><button className="workspace-nav-link w-full text-left" type="submit"><span className="nav-icon">↪</span>Sign out</button></form>
        </div>
      </aside>
      <main className="workspace-main">
        <header className="workspace-topbar"><div><span className="topbar-kicker">NYRO ANATOMY / {plan.toUpperCase()} PLAN</span><strong>Welcome, {name}</strong></div><Link className="avatar-link" href="/dashboard/profile" aria-label="Open profile">{initials}</Link></header>
        <div className="workspace-content">{children}</div>
      </main>
    </div>
  );
}
