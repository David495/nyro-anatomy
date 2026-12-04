"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export async function updatePassword(formData: FormData) {
 const password=String(formData.get("password")??"");
 if(password.length<8) redirect("/update-password?error=Password%20must%20be%20at%20least%208%20characters");
 const supabase=await createClient();
 const {data}=await supabase.auth.getClaims();
 if(!data?.claims) redirect("/login?error=Please%20open%20the%20password%20reset%20link%20again");
 const {error}=await supabase.auth.updateUser({password});
 if(error) redirect("/update-password?error="+encodeURIComponent(error.message));
 redirect("/login?message=Password%20updated.%20Please%20log%20in");
}