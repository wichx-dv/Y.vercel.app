import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("ไม่พบ SUPABASE_URL หรือ SUPABASE_SERVICE_ROLE_KEY ใน .env.local");
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false } });

const DEFAULT_PASSWORD = "changeme123";

const seedUsers = [
  { name: "แอดมิน", username: "admin", is_admin: true },
  { name: "สมาชิก 2", username: "member2", is_admin: false },
  { name: "สมาชิก 3", username: "member3", is_admin: false },
  { name: "สมาชิก 4", username: "member4", is_admin: false },
  { name: "สมาชิก 5", username: "member5", is_admin: false },
  { name: "สมาชิก 6", username: "member6", is_admin: false },
];

const { data: existing, error: fetchError } = await db.from("users").select("id");
if (fetchError) {
  console.error("เชื่อมต่อฐานข้อมูลไม่สำเร็จ:", fetchError.message);
  console.error("ตรวจสอบว่ารัน supabase/schema.sql แล้ว และ .env.local ถูกต้อง");
  process.exit(1);
}

if (existing.length > 0) {
  console.log(`มีผู้ใช้อยู่แล้ว ${existing.length} คน ข้ามการสร้างข้อมูลเริ่มต้น`);
  process.exit(0);
}

const password_hash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
const rows = seedUsers.map((u) => ({ ...u, password_hash }));

const { error } = await db.from("users").insert(rows);
if (error) {
  console.error("สร้างผู้ใช้ไม่สำเร็จ:", error.message);
  process.exit(1);
}

console.log("สร้างบัญชีเริ่มต้นสำเร็จ 6 บัญชี");
console.log("username: admin, member2, member3, member4, member5, member6");
console.log("รหัสผ่านเริ่มต้นของทุกคน:", DEFAULT_PASSWORD);
console.log("อย่าลืมเข้าไปเปลี่ยนรหัสผ่านแต่ละคนที่หน้า /admin หลังใช้งานจริง");
