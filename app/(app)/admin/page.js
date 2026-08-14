import Link from "next/link";
import { getMonthOverview, ensureMonthPayments, currentYearMonth, monthLabel } from "@/lib/payments";
import StatusBadge from "@/components/StatusBadge";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/Icons";
import { setPaidAction, setUnpaidAction } from "./actions";

function shiftMonth(year, month, delta) {
  let m = month + delta;
  let y = year;
  while (m < 1) {
    m += 12;
    y -= 1;
  }
  while (m > 12) {
    m -= 12;
    y += 1;
  }
  return { year: y, month: m };
}

export default async function AdminOverviewPage({ searchParams }) {
  const sp = await searchParams;
  const { year: curYear, month: curMonth } = currentYearMonth();

  const requestedYear = Number(sp?.year);
  const requestedMonth = Number(sp?.month);
  const year = Number.isInteger(requestedYear) ? requestedYear : curYear;
  const month = Number.isInteger(requestedMonth) && requestedMonth >= 1 && requestedMonth <= 12 ? requestedMonth : curMonth;

  await ensureMonthPayments(year, month);
  const overview = await getMonthOverview(year, month);

  const prev = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);
  const isCurrentMonth = year === curYear && month === curMonth;

  return (
    <section>
      <h2 className="mb-3 px-1 text-sm font-semibold text-neutral-700 dark:text-neutral-200">
        ภาพรวมสมาชิกทั้งหมด
      </h2>

      <div className="mb-4 flex items-center justify-between rounded-2xl border border-neutral-200/70 bg-white p-1.5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <Link
          href={`/admin?year=${prev.year}&month=${prev.month}`}
          className="flex h-8 w-8 items-center justify-center rounded-xl text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{monthLabel(year, month)}</span>
          {isCurrentMonth ? (
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-medium text-white">เดือนนี้</span>
          ) : null}
        </div>
        <Link
          href={`/admin?year=${next.year}&month=${next.month}`}
          className="flex h-8 w-8 items-center justify-center rounded-xl text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
        >
          <ChevronRightIcon className="h-4 w-4" />
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200/70 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        {overview.map((p, i) => (
          <div
            key={p.id}
            className={`flex items-center justify-between gap-3 px-4 py-3.5 text-sm ${
              i !== 0 ? "border-t border-neutral-100 dark:border-neutral-800" : ""
            }`}
          >
            <span className="font-medium text-neutral-700 dark:text-neutral-200">{p.users?.name}</span>
            <div className="flex items-center gap-2.5">
              <StatusBadge status={p.status} />
              {p.status === "paid" ? (
                <form action={setUnpaidAction}>
                  <input type="hidden" name="userId" value={p.user_id} />
                  <input type="hidden" name="year" value={year} />
                  <input type="hidden" name="month" value={month} />
                  <button type="submit" className="text-xs text-neutral-400 underline underline-offset-2 hover:text-red-600">
                    ยกเลิก
                  </button>
                </form>
              ) : (
                <form action={setPaidAction}>
                  <input type="hidden" name="userId" value={p.user_id} />
                  <input type="hidden" name="year" value={year} />
                  <input type="hidden" name="month" value={month} />
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
                  >
                    ทำเครื่องหมายว่าจ่ายแล้ว
                  </button>
                </form>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
