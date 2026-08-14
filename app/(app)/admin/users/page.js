import { supabaseAdmin } from "@/lib/db";
import { createUserAction, updateUserAction } from "../actions";

const inputClass =
  "w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-neutral-700 dark:bg-neutral-800/60";

export default async function AdminUsersPage({ searchParams }) {
  const sp = await searchParams;
  const db = supabaseAdmin();
  const { data: users } = await db.from("users").select("id, name, username, is_admin").order("id");

  return (
    <section>
      <h2 className="mb-3 px-1 text-sm font-semibold text-neutral-700 dark:text-neutral-200">
        จัดการสมาชิก
      </h2>

      {sp?.error ? (
        <p className="mb-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          บันทึกไม่สำเร็จ ตรวจสอบข้อมูลอีกครั้ง (username อาจซ้ำ หรือข้อมูลไม่ครบ)
        </p>
      ) : null}

      <div className="space-y-3">
        {(users || []).map((u) => (
          <form
            key={u.id}
            action={updateUserAction}
            className="rounded-2xl border border-neutral-200/70 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
          >
            <input type="hidden" name="userId" value={u.id} />
            <div className="mb-3 flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                {u.name?.trim()?.[0]?.toUpperCase() || "?"}
              </span>
              <p className="text-xs text-neutral-500">
                username: <span className="font-medium text-neutral-600 dark:text-neutral-300">{u.username}</span>
                {u.is_admin ? " · แอดมิน" : ""}
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input name="name" defaultValue={u.name} className={inputClass} />
              <input
                name="password"
                type="password"
                placeholder="รหัสผ่านใหม่ (เว้นว่างถ้าไม่เปลี่ยน)"
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              className="mt-3 rounded-lg bg-neutral-800 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-neutral-900 dark:bg-neutral-700 dark:hover:bg-neutral-600"
            >
              บันทึก
            </button>
          </form>
        ))}
      </div>

      <details className="group mt-3 rounded-2xl border border-dashed border-neutral-300 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900">
        <summary className="cursor-pointer text-sm font-medium text-neutral-600 dark:text-neutral-300">
          + เพิ่มสมาชิกใหม่
        </summary>
        <form action={createUserAction} className="mt-4 space-y-2.5">
          <input name="name" placeholder="ชื่อ" required className={inputClass} />
          <input name="username" placeholder="username" required className={inputClass} />
          <input name="password" type="password" placeholder="password" required className={inputClass} />
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-b from-red-500 to-red-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-red-500/20 transition hover:from-red-600 hover:to-red-700 active:scale-[0.99]"
          >
            เพิ่มสมาชิก
          </button>
        </form>
      </details>
    </section>
  );
}
