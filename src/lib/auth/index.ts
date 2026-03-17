import { createSupabaseServer } from "@/lib/supabase/server";
import { getUserById } from "@/lib/db";

export async function getCurrentUser() {
  const supabase = await createSupabaseServer();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) return null;

  const user = await getUserById(authUser.id);
  return user || null;
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function generateJoinCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}
