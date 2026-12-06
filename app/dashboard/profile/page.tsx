import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateStudentProfile } from "./actions";

const levels = ["100", "200", "300", "400", "500", "600", "Postgraduate"];

export default async function StudentProfilePage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login");

  const [{ data: profile }, { data: userData }] = await Promise.all([
    supabase.from("profiles").select("full_name, university, faculty, department, academic_level").eq("id", userId).maybeSingle(),
    supabase.auth.getUser(),
  ]);

  const fullName = profile?.full_name || String(userData.user?.user_metadata?.full_name || "");
  const initials = fullName.split(/\s+/).filter(Boolean).slice(0, 2).map((part: string) => part[0]).join("").toUpperCase() || "NA";
  const email = userData.user?.email || "";

  return (
    <section className="inner-page">
      <Link href="/dashboard" className="back-link">← Dashboard</Link>
      <span className="eyebrow">YOUR STUDENT IDENTITY</span>
      <h1>My <em>profile.</em></h1>
      <p className="inner-intro">Keep your academic details accurate. Your university and department help organise institution-based learning communities and leaderboards.</p>
      <div className="profile-preview mb-6">
        <div className="profile-avatar">{initials}</div>
        <div className="min-w-0"><span className="eyebrow">NYRO ANATOMY STUDENT</span><h2>{fullName || "Student profile"}</h2><p className="break-all">{email}</p></div>
      </div>
      {params.error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{params.error}</p>}
      {params.message && <p role="status" className="mb-5 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">{params.message}</p>}
      <form action={updateStudentProfile} className="panel-card grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-bold text-slate-700 sm:col-span-2">Full name<input name="full_name" required maxLength={120} defaultValue={profile?.full_name || fullName} className="profile-input" autoComplete="name" /></label>
        <label className="grid gap-2 text-sm font-bold text-slate-700 sm:col-span-2">University<input name="university" required maxLength={120} defaultValue={profile?.university || ""} className="profile-input" placeholder="Your university" /></label>
        <label className="grid gap-2 text-sm font-bold text-slate-700">Faculty<input name="faculty" required maxLength={120} defaultValue={profile?.faculty || ""} className="profile-input" placeholder="Your faculty" /></label>
        <label className="grid gap-2 text-sm font-bold text-slate-700">Department<input name="department" required maxLength={120} defaultValue={profile?.department || ""} className="profile-input" placeholder="Your department" /></label>
        <label className="grid gap-2 text-sm font-bold text-slate-700 sm:col-span-2">Academic level<select name="academic_level" required defaultValue={profile?.academic_level || ""} className="profile-input"><option value="" disabled>Select your level</option>{levels.map((level) => <option key={level} value={level}>{level === "Postgraduate" ? level : level + " level"}</option>)}</select></label>
        <div className="sm:col-span-2"><button type="submit" className="button-primary w-full sm:w-auto">Save profile changes →</button></div>
      </form>
      <div className="notice-panel mt-5"><strong>Your academic details help organise your learning experience.</strong><p>Your university, faculty, department and academic level can be used to organise institution-based learning communities and leaderboards. Your email address is managed by your sign-in account.</p></div>
    </section>
  );
}
