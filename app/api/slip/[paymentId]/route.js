import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/db";

const MIME_TYPES = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

// สตรีมรูปสลิปกลับไปให้ browser หลังเช็คสิทธิ์ก่อนเสมอ
// (เจ้าของสลิปเอง หรือแอดมิน เท่านั้นที่ดูได้ — ไม่ผูก URL ตรงไปที่ storage สาธารณะ)
export async function GET(request, { params }) {
  const { paymentId } = await params;
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });

  const db = supabaseAdmin();
  const { data: payment } = await db
    .from("payments")
    .select("id, user_id, slip_path")
    .eq("id", paymentId)
    .maybeSingle();

  if (!payment || !payment.slip_path) {
    return new NextResponse("Not found", { status: 404 });
  }
  if (!user.is_admin && payment.user_id !== user.id) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const { data: file, error } = await db.storage.from("slips").download(payment.slip_path);
  if (error || !file) return new NextResponse("Not found", { status: 404 });

  const ext = payment.slip_path.split(".").pop()?.toLowerCase();
  const contentType = MIME_TYPES[ext] || file.type || "application/octet-stream";
  const buffer = Buffer.from(await file.arrayBuffer());

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "private, no-store",
    },
  });
}
