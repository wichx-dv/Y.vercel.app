"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/db";
import { verifyPassword, createSession } from "@/lib/auth";

export async function loginAction(formData) {
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");

  if (!username || !password) redirect("/login?error=1");

  const db = supabaseAdmin();
  const { data: user } = await db
    .from("users")
    .select("id, password_hash")
    .eq("username", username)
    .maybeSingle();

  if (!user || !(await verifyPassword(password, user.password_hash))) {
    redirect("/login?error=1");
  }

  await createSession(user.id);
  redirect("/");
}
