import { supabaseAdmin } from "@/lib/db";
import Toast from "@/components/Toast";
import { updateSettingsAction } from "../actions";

const inputClass =
  "w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-neutral-700 dark:bg-neutral-800/60";

export default async function AdminSettingsPage({ searchParams }) {
  const sp = await searchParams;
  const db = supabaseAdmin();
  const { data: settingsRows } = await db.from("settings").select("key, value");
  const settings = Object.fromEntries((settingsRows || []).map((s) => [s.key, s.value]));

  return (
    <section>
      <Toast key={sp?.status || "none"} status={sp?.status} />
      <h2 className="mb-3 px-1 text-sm font-semibold text-neutral-700 dark:text-neutral-200">
        ตั้งค่าการรับเงิน
      </h2>
      <div className="rounded-3xl border border-neutral-200/70 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 sm:p-7">
        <form action={updateSettingsAction} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-neutral-600 dark:text-neutral-300">
              ยอดเงินต่อคน/เดือน (บาท)
            </label>
            <input
              name="amount_per_person"
              type="number"
              step="0.01"
              min="0"
              defaultValue={settings.amount_per_person || 0}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-neutral-600 dark:text-neutral-300">
              เลขพร้อมเพย์ (เบอร์โทร/เลขบัตร ปชช.)
            </label>
            <input name="promptpay_id" defaultValue={settings.promptpay_id || ""} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-neutral-600 dark:text-neutral-300">
              ชื่อผู้รับเงิน (แสดงให้สมาชิกเห็น)
            </label>
            <input
              name="promptpay_owner_name"
              defaultValue={settings.promptpay_owner_name || ""}
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-b from-red-500 to-red-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-red-500/20 transition hover:from-red-600 hover:to-red-700 active:scale-[0.99] sm:col-span-2 sm:w-fit"
          >
            บันทึกการตั้งค่า
          </button>
        </form>
      </div>
    </section>
  );
}
