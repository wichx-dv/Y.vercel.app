import { createClient } from "@supabase/supabase-js";

let client;

// ใช้ service role key ฝั่ง server เท่านั้น (ห้ามส่งไปฝั่งเบราว์เซอร์เด็ดขาด)
// เพราะ key ตัวนี้อ่าน/เขียนข้อมูลได้ทุกตารางโดยไม่เช็คสิทธิ์ใดๆ
export function supabaseAdmin() {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      throw new Error(
        "ไม่พบ SUPABASE_URL หรือ SUPABASE_SERVICE_ROLE_KEY — ตั้งค่าใน .env.local ก่อน (ดูตัวอย่างใน .env.example)"
      );
    }
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}
