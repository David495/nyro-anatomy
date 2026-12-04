import { createBrowserClient } from "@supabase/ssr";

const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || ! publishableKey) {
    throw new Error("Supabase is not configured. Add the project URL and publishable key to your environment variables.");
  }

  return createBrowserClient(url, publishableKey, {
    cookieOptions: {
      maxAge: SESSION_MAX_AGE,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
  });
}
