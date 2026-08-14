"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/db";
import { requireAdmin, hashPassword } from "@/lib/auth";
import { ensureUserMonthPayment } from "@/lib/payments";

export async function updateSettingsAction(formData) {
  await requireAdmin();
  const amount = String(formData.get("amount_per_person") || "0");
  const promptpayId = String(formData.get("promptpay_id") || "").trim();
  const ownerName = String(formData.get("promptpay_owner_name") || "").trim();

  const db = supabaseAdmin();
  const results = await Promise.all([
    db.from("settings").update({ value: amount }).eq("key", "amount_per_person"),
    db.from("settings").update({ value: promptpayId }).eq("key", "promptpay_id"),
    db
      .from("settings")
      .update({ value: ownerName })
      .eq("key", "promptpay_owner_name"),
  ]);

  const failed = results.find((r) => r.error);
  if (failed) {
    console.error(failed.error);
    redirect("/admin/settings?status=error");
  }

  redirect("/admin/settings?status=success");
}

export async function confirmPaymentAction(formData) {
  const admin = await requireAdmin();
  const paymentId = String(formData.get("paymentId") || "");

  const db = supabaseAdmin();
  await db
    .from("payments")
    .update({
      status: "paid",
      confirmed_at: new Date().toISOString(),
      confirmed_by: admin.id,
    })
    .eq("id", paymentId);

  redirect("/admin/pending");
}

export async function rejectPaymentAction(formData) {
  await requireAdmin();
  const paymentId = String(formData.get("paymentId") || "");

  const db = supabaseAdmin();
  await db.from("payments").update({ status: "unpaid" }).eq("id", paymentId);

  redirect("/admin/pending");
}

// แอดมินกดยืนยันสถานะให้เองโดยตรง (เช่น ได้รับเงินสด หรือเช็คกับธนาคารเองแล้ว)
// ไม่จำเป็นต้องรอให้สมาชิกอัปโหลดสลิปก่อน
export async function setPaidAction(formData) {
  const admin = await requireAdmin();
  const userId = String(formData.get("userId") || "");
  const year = Number(formData.get("year"));
  const month = Number(formData.get("month"));

  const payment = await ensureUserMonthPayment(userId, year, month);
  const db = supabaseAdmin();
  await db
    .from("payments")
    .update({
      status: "paid",
      confirmed_at: new Date().toISOString(),
      confirmed_by: admin.id,
    })
    .eq("id", payment.id);

  redirect(`/admin?year=${year}&month=${month}`);
}

export async function setUnpaidAction(formData) {
  await requireAdmin();
  const userId = String(formData.get("userId") || "");
  const year = Number(formData.get("year"));
  const month = Number(formData.get("month"));

  const payment = await ensureUserMonthPayment(userId, year, month);
  const db = supabaseAdmin();
  await db
    .from("payments")
    .update({ status: "unpaid", confirmed_at: null, confirmed_by: null })
    .eq("id", payment.id);

  redirect(`/admin?year=${year}&month=${month}`);
}

export async function createUserAction(formData) {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");

  if (!name || !username || !password) redirect("/admin/users?error=1");

  const db = supabaseAdmin();
  const password_hash = await hashPassword(password);
  const { error } = await db.from("users").insert({ name, username, password_hash });

  if (error) {
    console.error(error);
    redirect("/admin/users?error=1");
  }

  redirect("/admin/users");
}

export async function updateUserAction(formData) {
  await requireAdmin();
  const userId = String(formData.get("userId") || "");
  const name = String(formData.get("name") || "").trim();
  const password = String(formData.get("password") || "");

  if (!name) redirect("/admin/users?error=1");

  const db = supabaseAdmin();
  const update = { name };
  if (password) update.password_hash = await hashPassword(password);

  const { error } = await db.from("users").update(update).eq("id", userId);
  if (error) {
    console.error(error);
    redirect("/admin/users?error=1");
  }

  redirect("/admin/users");
}
