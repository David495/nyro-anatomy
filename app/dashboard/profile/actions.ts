"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function updateStudentProfile(formData: FormData) {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const university = String(formData.get("university") ?? "").trim();
  const faculty = String(formData.get("faculty") ?? "").trim();
  const department = String(formData.get("department") ?? "").trim();
  const academicLevel = String(formData.get("academic_level") ?? "").trim();

  if (!fullName || !university || !faculty || !department || !academicLevel) {
    redirect("/dashboard/profile?error=Complete%20all%20profile%20fields");
  }
  if ([fullName, university, faculty, department].some((value) => value.length > 120)) {
    redirect("/dashboard/profile?error=Please%20keep%20profile%20fields%20under%20120%20characters");
  }

  const allowedLevels = ["100", "200", "300", "400", "500", "600", "Postgraduate"];
  if (!allowedLevels.includes(academicLevel)) {
    redirect("/dashboard/profile?error=Select%20a%20valid%20academic%20level");
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, university, faculty, department, academic_level: academicLevel })
    .eq("id", userId);

  if (error) redirect("/dashboard/profile?error=Unable%20to%20save%20your%20profile");
  redirect("/dashboard/profile?message=Profile%20updated");
}
