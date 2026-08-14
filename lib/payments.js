import { supabaseAdmin } from "./db";

export const THAI_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

export function monthLabel(year, month) {
  return `${THAI_MONTHS[month - 1]} ${year + 543}`;
}

export function currentYearMonth() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

// รายชื่อ {year, month} ของ n เดือนล่าสุด เรียงจากเดือนปัจจุบันย้อนหลังไป
export function lastNMonths(n = 12, from = currentYearMonth()) {
  const months = [];
  let { year, month } = from;
  for (let i = 0; i < n; i++) {
    months.push({ year, month });
    month -= 1;
    if (month === 0) {
      month = 12;
      year -= 1;
    }
  }
  return months;
}

export async function getAmountPerPerson() {
  const db = supabaseAdmin();
  const { data } = await db
    .from("settings")
    .select("value")
    .eq("key", "amount_per_person")
    .maybeSingle();
  return Number(data?.value || 0);
}

// สร้างแถว payments ของเดือนนี้ให้ทุกคนถ้ายังไม่มี (เรียกทุกครั้งที่เปิด dashboard)
export async function ensureMonthPayments(year, month) {
  const db = supabaseAdmin();
  const { data: users } = await db.from("users").select("id");
  const amount = await getAmountPerPerson();

  const { data: existing } = await db
    .from("payments")
    .select("user_id")
    .eq("year", year)
    .eq("month", month);

  const existingIds = new Set((existing || []).map((p) => p.user_id));
  const missing = (users || []).filter((u) => !existingIds.has(u.id));

  if (missing.length > 0) {
    await db.from("payments").insert(
      missing.map((u) => ({
        user_id: u.id,
        year,
        month,
        amount,
        status: "unpaid",
      }))
    );
  }
}

export async function getUserHistory(userId, limit = 12) {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from("payments")
    .select("id, year, month, amount, status, submitted_at, confirmed_at")
    .eq("user_id", userId)
    .order("year", { ascending: false })
    .order("month", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

// สร้างแถว payments ของเดือนที่ระบุให้ผู้ใช้คนเดียว (ถ้ายังไม่มี) แล้วคืนค่าแถวนั้น
// ใช้ตอนสมาชิกเลือกจ่ายเดือนที่ยังไม่เคยมีแถวในฐานข้อมูล (เช่นเดือนเก่าที่ยังไม่เคยเปิดหน้า /pay)
export async function ensureUserMonthPayment(userId, year, month) {
  const db = supabaseAdmin();
  const { data: existing } = await db
    .from("payments")
    .select("id, year, month, amount, status")
    .eq("user_id", userId)
    .eq("year", year)
    .eq("month", month)
    .maybeSingle();
  if (existing) return existing;

  const amount = await getAmountPerPerson();
  const { data, error } = await db
    .from("payments")
    .insert({ user_id: userId, year, month, amount, status: "unpaid" })
    .select("id, year, month, amount, status")
    .single();
  if (error) throw error;
  return data;
}

// สถานะของ n เดือนล่าสุดของผู้ใช้คนเดียว — เดือนที่ยังไม่มีแถวในฐานข้อมูลจะแสดงเป็น "unpaid" แบบ virtual
// (ยังไม่ insert ลงฐานข้อมูลจนกว่าจะกดเลือกจ่ายเดือนนั้นจริงๆ ผ่าน ensureUserMonthPayment)
export async function getUserMonthsGrid(userId, n = 12) {
  const months = lastNMonths(n);
  const rows = await getUserHistory(userId, n);
  const byKey = new Map(rows.map((r) => [`${r.year}-${r.month}`, r]));
  const amount = await getAmountPerPerson();

  return months.map(({ year, month }) => {
    const row = byKey.get(`${year}-${month}`);
    return row || { id: null, year, month, amount, status: "unpaid" };
  });
}

// สถานะทั้ง 12 เดือน (ม.ค.-ธ.ค.) ของปีที่ระบุ สำหรับผู้ใช้คนเดียว
// เดือนที่ยังไม่มีแถวในฐานข้อมูลจะแสดงเป็น "unpaid" แบบ virtual เหมือน getUserMonthsGrid
export async function getUserYearGrid(userId, year) {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from("payments")
    .select("id, year, month, amount, status, submitted_at, confirmed_at")
    .eq("user_id", userId)
    .eq("year", year);
  if (error) throw error;

  const byMonth = new Map((data || []).map((r) => [r.month, r]));
  const amount = await getAmountPerPerson();

  return Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    return byMonth.get(month) || { id: null, year, month, amount, status: "unpaid" };
  });
}

export async function getMonthOverview(year, month) {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from("payments")
    .select("id, status, amount, submitted_at, confirmed_at, user_id, users!payments_user_id_fkey(id, name)")
    .eq("year", year)
    .eq("month", month)
    .order("user_id", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function getPendingReview() {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from("payments")
    .select("id, year, month, amount, status, slip_path, submitted_at, user_id, users!payments_user_id_fkey(id, name)")
    .eq("status", "pending_review")
    .order("submitted_at", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function getPaymentById(id) {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from("payments")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}
