import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getEffectivePlan, getPlanFeatures } from "@/lib/plans";

export default async function AnatomyLabPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  const { data: profile } = userId
    ? await supabase
        .from("profiles")
        .select("trial_ends_at, subscription_status, subscription_ends_at")
        .eq("id", userId)
        .maybeSingle()
    : { data: null };

  const plan = getEffectivePlan(profile);
  const features = getPlanFeatures(plan);

  const featureRows = [
    { name: "Bone and skeletal anatomy", available: features.bones, detail: "Explore the bone framework." },
    { name: "Assembled muscle layer", available: features.assembledMuscles, detail: "View the muscles together as one anatomical layer." },
    { name: "Veins and vessels", available: features.veins, detail: "Explore the vascular layer." },
    { name: "Leaderboard", available: features.leaderboard, detail: "Compete with students and your institution." },
    { name: "Individual muscle isolation", available: features.individualMuscleIsolation, detail: "Select, isolate and inspect muscles one at a time." },
    { name: "Build muscles one by one", available: features.muscleByMuscleAssembly, detail: "Add individual muscles to the model in sequence." },
  ];

  return (
    <section className="inner-page">
      <Link href="/dashboard" className="back-link">← Dashboard</Link>
      <span className="eyebrow">INTERACTIVE LEARNING / {plan.toUpperCase()} PLAN</span>
      <h1>3D Anatomy <em>Laboratory.</em></h1>
      <p className="inner-intro">Explore the body by anatomical layers. Free students can study bones, assembled muscles and veins. Pro unlocks detailed muscle-by-muscle exploration.</p>

      <div className="notice-panel">
        <strong>Your current access: {plan.toUpperCase()}</strong>
        <p>{plan === "pro" ? "Individual muscle exploration is included while your Pro access is active." : "You have access to the core anatomy layers. Upgrade to Pro to isolate and assemble individual muscles."}</p>
        {plan === "free" && <Link href="/pricing" className="text-link">Explore Pro <span>↗</span></Link>}
      </div>

      <div className="lab-mode-grid">
        <article className="lab-mode-card explore-mode">
          <span className="mode-index">MODE 01</span>
          <div className="lab-illustration"><span className="body-shape">◉</span><span className="axis axis-a"/><span className="axis axis-b"/></div>
          <h2>Explore & dissect</h2>
          <p>Explore the skeleton, assembled muscles and veins. Pro students will also be able to isolate individual muscles.</p>
          <span className="coming-soon">3D VIEWER IN DEVELOPMENT</span>
        </article>
        <article className="lab-mode-card build-mode">
          <span className="mode-index">MODE 02</span>
          <div className="lab-illustration build-illustration"><span className="body-shape">✣</span><span className="axis axis-a"/><span className="axis axis-b"/></div>
          <h2>Build a human</h2>
          <p>Begin with bones and add anatomical structures. Pro unlocks adding muscles individually, one by one.</p>
          <span className="coming-soon">ASSEMBLY MODE IN DEVELOPMENT</span>
        </article>
      </div>

      <div className="panel-card mt-8">
        <div className="section-heading compact"><div><span className="eyebrow">PLAN FEATURES</span><h2>What your plan includes</h2></div><span className="muted-count">{plan.toUpperCase()}</span></div>
        <div className="grid gap-3 sm:grid-cols-2">
          {featureRows.map((feature) => <div key={feature.name} className="rounded-xl border border-slate-200/10 p-4">
            <div className="flex items-center justify-between gap-3"><strong className="text-sm">{feature.name}</strong><span className={feature.available ? "text-xs font-bold text-emerald-400" : "text-xs font-bold text-amber-300"}>{feature.available ? "Included" : "PRO"}</span></div>
            <p className="mt-2 text-xs leading-5 opacity-70">{feature.detail}</p>
          </div>)}
        </div>
      </div>

      <div className="notice-panel mt-6">
        <strong>3D viewer development</strong>
        <p>The viewer and verified anatomical models are still being built. This page currently previews plan access; it does not yet load or restrict a live 3D model.</p>
      </div>
    </section>
  );
}
