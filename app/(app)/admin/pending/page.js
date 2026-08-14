import { getPendingReview, monthLabel } from "@/lib/payments";
import { ClockIcon } from "@/components/Icons";
import { confirmPaymentAction, rejectPaymentAction } from "../actions";

export default async function AdminPendingPage() {
  const pending = await getPendingReview();

  return (
    <section>
      <div className="mb-3 flex items-center gap-2 px-1">
        <ClockIcon className="h-4 w-4 text-neutral-400" />
        <h2 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">รอตรวจสอบ</h2>
        <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
          {pending.length}
        </span>
      </div>

      {pending.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-200 px-4 py-6 text-center text-sm text-neutral-400 dark:border-neutral-800">
          ไม่มีรายการรอตรวจสอบ
        </p>
      ) : (
        <div className="space-y-3">
          {pending.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-4 rounded-2xl border border-neutral-200/70 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
            >
              <a href={`/api/slip/${p.id}`} target="_blank" rel="noreferrer" className="shrink-0 overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/slip/${p.id}`}
                  alt="สลิป"
                  className="h-20 w-20 border border-neutral-200 object-cover transition hover:scale-105 dark:border-neutral-800"
                />
              </a>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{p.users?.name}</p>
                <p className="text-xs text-neutral-500">
                  {monthLabel(p.year, p.month)} · {Number(p.amount).toLocaleString("th-TH")} บาท
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <form action={confirmPaymentAction}>
                  <input type="hidden" name="paymentId" value={p.id} />
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
                  >
                    ยืนยัน
                  </button>
                </form>
                <form action={rejectPaymentAction}>
                  <input type="hidden" name="paymentId" value={p.id} />
                  <button
                    type="submit"
                    className="rounded-lg bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
                  >
                    ปฏิเสธ
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
