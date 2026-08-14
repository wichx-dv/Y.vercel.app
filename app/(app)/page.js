import Link from "next/link";
import { requireUser } from "@/lib/auth";
import {
  ensureUserMonthPayment,
  getUserYearGrid,
  currentYearMonth,
  monthLabel,
  THAI_MONTHS,
} from "@/lib/payments";
import StatusBadge from "@/components/StatusBadge";
import { ChevronRightIcon } from "@/components/Icons";

const HERO_STYLES = {
  paid: "from-emerald-500 to-emerald-600 shadow-emerald-500/25",
  pending_review: "from-amber-500 to-amber-600 shadow-amber-500/25",
  unpaid: "from-red-500 to-rose-600 shadow-red-500/25",
};

export default async function DashboardPage() {
  const user = await requireUser();
  const { year, month } = currentYearMonth();
  await ensureUserMonthPayment(user.id, year, month);

  const months = await getUserYearGrid(user.id, year);
  const current = months.find((m) => m.year === year && m.month === month);
  const status = current?.status ?? "unpaid";

  return (
    <div className="space-y-8">
      <section
        className={`rounded-3xl bg-gradient-to-br p-6 text-white shadow-xl sm:p-8 ${HERO_STYLES[status]}`}
      >
        <p className="text-sm font-medium text-white/80">เดือนนี้ · {monthLabel(year, month)}</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {Number(current?.amount ?? 0).toLocaleString("th-TH")}
              <span className="ml-1 text-lg font-normal text-white/80">บาท</span>
            </p>
            <div className="mt-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium ring-1 ring-inset ring-white/25">
                {status === "paid" ? "จ่ายแล้ว" : status === "pending_review" ? "รอตรวจสอบ" : "ยังไม่จ่าย"}
              </span>
            </div>
          </div>
          {status !== "paid" ? (
            <Link
              href="/pay"
              className="shrink-0 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-red-600 shadow-lg transition hover:bg-white/90 active:scale-[0.98]"
            >
              {status === "pending_review" ? "ดูสถานะ" : "จ่ายเงินตอนนี้"}
            </Link>
          ) : null}
        </div>
      </section>

      <section>
        <h2 className="mb-3 px-1 text-sm font-semibold text-neutral-500">
          ประวัติของฉัน · ปี {year + 543}
        </h2>
        <div className="overflow-hidden rounded-2xl border border-neutral-200/70 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
          {months.map((m, i) => {
            const isThisMonth = m.year === year && m.month === month;
            return (
              <div
                key={`${m.year}-${m.month}`}
                className={`flex items-center justify-between px-4 py-3.5 text-sm ${
                  i !== 0 ? "border-t border-neutral-100 dark:border-neutral-800" : ""
                } ${isThisMonth ? "bg-red-50/70 dark:bg-red-500/10" : ""}`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`font-medium ${
                      isThisMonth ? "text-red-600 dark:text-red-400" : "text-neutral-700 dark:text-neutral-200"
                    }`}
                  >
                    {THAI_MONTHS[m.month - 1]}
                  </span>
                  {isThisMonth ? (
                    <span className="rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-medium text-white">
                      เดือนนี้
                    </span>
                  ) : null}
                </span>
                <StatusBadge status={m.status} />
              </div>
            );
          })}
        </div>
      </section>

      {status !== "paid" ? (
        <Link
          href="/pay"
          className="flex items-center justify-between rounded-2xl border border-dashed border-neutral-300 px-4 py-3.5 text-sm font-medium text-neutral-500 transition hover:border-red-300 hover:text-red-600 dark:border-neutral-700 dark:hover:border-red-500/40"
        >
          ต้องการจ่ายย้อนหลังเดือนอื่นไหม?
          <ChevronRightIcon className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}
