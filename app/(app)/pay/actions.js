"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export async function uploadSlipAction(formData) {
  const user = await requireUser();
  const paymentId = String(formData.get("paymentId") || "");
  const year = String(formData.get("year") || "");
  const month = String(formData.get("month") || "");
  const file = formData.get("slip");

  const backUrl = `/pay?year=${year}&month=${month}`;

  if (!paymentId || !(file instanceof File) || file.size === 0) {
    redirect(`${backUrl}&error=1`);
  }

  const db = supabaseAdmin();
  const { data: payment } = await db
    .from("payments")
    .select("id, user_id, status")
    .eq("id", paymentId)
    .maybeSingle();

  if (!payment || payment.user_id !== user.id) redirect(`${backUrl}&error=1`);
  if (payment.status === "paid") redirect(backUrl);

  const bytes = Buffer.from(await file.arrayBuffer());
  const safeName = (file.name || "slip.jpg").replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `payments/${paymentId}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await db.storage
    .from("slips")
    .upload(path, bytes, {
      contentType: file.type || "image/jpeg",
      upsert: false,
    });

  if (uploadError) {
    console.error(uploadError);
    redirect(`${backUrl}&error=1`);
  }

  await db
    .from("payments")
    .update({
      slip_path: path,
      status: "pending_review",
      submitted_at: new Date().toISOString(),
    })
    .eq("id", paymentId);

  redirect(backUrl);
}
