"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signUp(formData: FormData) {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const university = String(formData.get("university") ?? "").trim();
  const faculty = String(formData.get("faculty") ?? "").trim();
  const department = String(formData.get("department") ?? "").trim();
  const academicLevel = String(formData.get("academic_level") ?? "").trim();

  if (!fullName || !email || !password || !university || !faculty || !department || !academicLevel) {
    redirect("/register?error=Complete%20all%20required%20fields");
  }
  if (password.length < 8) redirect("/register?error=Password%20must%20be%20at%20least%208%20characters");

  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/confirm?next=/dashboard`,
      data: { full_name: fullName, university, faculty, department, academic_level: academicLevel, account_type: "student" },
    },
  });

  if (error) redirect(`/register?error=${encodeURIComponent(error.message)}`);
  if (data.session) redirect("/dashboard");
  redirect("/register?message=Check%20your%20email%20to%20confirm%20your%20account");
}
