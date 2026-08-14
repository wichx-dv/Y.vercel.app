import bcrypt from "bcryptjs";
import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "./db";

const SESSION_COOKIE = "session_token";
const SESSION_DAYS = 30;

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  const db = supabaseAdmin();
  const { error } = await db
    .from("sessions")
    .insert({ token, user_id: userId, expires_at: expiresAt.toISOString() });
  if (error) throw error;

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = supabaseAdmin();
    await db.from("sessions").delete().eq("token", token);
  }
  jar.delete(SESSION_COOKIE);
}

// คืนค่า user ปัจจุบัน หรือ null ถ้ายังไม่ได้ล็อกอิน / session หมดอายุ
export async function getCurrentUser() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const db = supabaseAdmin();
  const { data: session } = await db
    .from("sessions")
    .select("user_id, expires_at")
    .eq("token", token)
    .maybeSingle();

  if (!session) return null;
  if (new Date(session.expires_at) < new Date()) return null;

  const { data: user } = await db
    .from("users")
    .select("id, name, username, is_admin")
    .eq("id", session.user_id)
    .maybeSingle();

  return user || null;
}

// ใช้ในหน้าที่ต้องล็อกอินก่อนถึงจะเข้าได้ — ถ้ายังไม่ล็อกอินจะเด้งไป /login ทันที
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

// ใช้ในหน้าที่แอดมินเท่านั้นที่เข้าได้
export async function requireAdmin() {
  const user = await requireUser();
  if (!user.is_admin) redirect("/");
  return user;
}
