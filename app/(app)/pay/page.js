import Link from "next/link";
import generatePayload from "promptpay-qr";
import QRCode from "qrcode";
import { requireUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/db";
import {
  ensureUserMonthPayment,
  getUserMonthsGrid,
  lastNMonths,
  currentYearMonth,
  monthLabel,
} from "@/lib/payments";
import StatusBadge from "@/components/StatusBadge";
import { ChevronRightIcon } from "@/components/Icons";
import FileInput from "@/components/FileInput";
import { uploadSlipAction } from "./actions";

export default async function PayPage({ searchParams }) {
  const sp = await searchParams;
  const user = await requireUser();
  const { year: curYear, month: curMonth } = currentYearMonth();

  const selectableMonths = lastNMonths(12);
  const requestedYear = Number(sp?.year);
  const requestedMonth = Number(sp?.month);
  const isValidRequest = selectableMonths.some(
    (m) => m.year === requestedYear && m.month === requestedMonth
  );
  const { year, month } = isValidRequest
    ? { year: requestedYear, month: requestedMonth }
    : { year: curYear, month: curMonth };

  const payment = await ensureUserMonthPayment(user.id, year, month);
  const months = await getUserMonthsGrid(user.id, 12);

  const db = supabaseAdmin();
  const { data: settingsRows } = await db.from("settings").select("key, value");
  const settings = Object.fromEntries((settingsRows || []).map((s) => [s.key, s.value]));
  const promptpayId = settings.promptpay_id;

  let qrDataUrl = null;
  if (promptpayId && payment.status !== "paid") {
    const payload = generatePayload(promptpayId, { amount: Number(payment.amount || 0) });
    qrDataUrl = await QRCode.toDataURL(payload, { width: 288, margin: 1 });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-lg font-semibold">เลือกเดือนที่จะจ่าย</h1>
        <p className="mt-0.5 text-sm text-neutral-500">
          แตะเดือนที่ยังไม่จ่ายเพื่อจ่ายเงิน เดือนที่จ่ายแล้วจะเลือกซ้ำไม่ได้
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200/70 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        {months.map((m, i) => {
          const isSelected = m.year === year && m.month === month;
          const isPaid = m.status === "paid";
          const borderClass = i !== 0 ? "border-t border-neutral-100 dark:border-neutral-800" : "";

          if (isPaid) {
            return (
              <div
                key={`${m.year}-${m.month}`}
                className={`flex items-center justify-between px-4 py-3.5 text-sm ${borderClass}`}
              >
                <span className="text-neutral-500">{monthLabel(m.year, m.month)}</span>
                <StatusBadge status={m.status} />
              </div>
            );
          }

          return (
            <Link
              key={`${m.year}-${m.month}`}
              href={`/pay?year=${m.year}&month=${m.month}`}
              className={`flex items-center justify-between px-4 py-3.5 text-sm transition ${borderClass} ${
                isSelected
                  ? "bg-red-50 dark:bg-red-500/10"
                  : "hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
              }`}
            >
              <span
                className={`font-medium ${
                  isSelected ? "text-red-600 dark:text-red-400" : "text-neutral-700 dark:text-neutral-200"
                }`}
              >
                {monthLabel(m.year, m.month)}
              </span>
              <div className="flex items-center gap-2">
                <StatusBadge status={m.status} />
                <ChevronRightIcon
                  className={`h-4 w-4 ${isSelected ? "text-red-500" : "text-neutral-300 dark:text-neutral-600"}`}
                />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="rounded-3xl border border-neutral-200/70 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-sm font-semibold text-neutral-500">{monthLabel(year, month)}</p>
          <p className="text-2xl font-semibold">
            {Number(payment.amount ?? 0).toLocaleString("th-TH")}
            <span className="ml-1 text-base font-normal text-neutral-400">บาท</span>
          </p>
          <StatusBadge status={payment.status} />
        </div>

        <div className="mt-6 flex flex-col items-center gap-3">
          {payment.status === "paid" ? (
            <p className="text-sm text-neutral-500">คุณจ่ายเงินเดือนนี้เรียบร้อยแล้ว</p>
          ) : payment.status === "pending_review" ? (
            <p className="text-center text-sm text-neutral-500">
              อัปโหลดสลิปแล้ว กำลังรอแอดมินตรวจสอบ
              <br />
              ถ้าอัปโหลดผิดไฟล์ อัปโหลดใหม่ทับได้ที่ฟอร์มด้านล่าง
            </p>
          ) : null}

          {!promptpayId ? (
            <p className="rounded-xl bg-amber-50 px-4 py-3 text-center text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
              แอดมินยังไม่ได้ตั้งค่าเลขพร้อมเพย์สำหรับรับเงิน กรุณาติดต่อแอดมิน
            </p>
          ) : payment.status !== "paid" ? (
            <>
              {qrDataUrl ? (
                <div className="rounded-2xl border-2 border-dashed border-neutral-200 p-3 dark:border-neutral-700">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrDataUrl} alt="PromptPay QR" className="h-64 w-64 rounded-lg" />
                </div>
              ) : null}
              <p className="text-xs text-neutral-400">สแกนเพื่อจ่ายผ่านแอปธนาคาร</p>
            </>
          ) : null}
        </div>
      </div>

      {payment.status !== "paid" ? (
        <form
          action={uploadSlipAction}
          className="rounded-3xl border border-neutral-200/70 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 sm:p-8"
        >
          <input type="hidden" name="paymentId" value={payment.id} />
          <input type="hidden" name="year" value={year} />
          <input type="hidden" name="month" value={month} />

          <label htmlFor="slip" className="mb-3 block text-sm font-medium">
            อัปโหลดรูปสลิปโอนเงิน
          </label>
          <FileInput />

          {sp?.error ? (
            <p className="mt-3 text-sm text-red-600">อัปโหลดไม่สำเร็จ กรุณาลองใหม่</p>
          ) : null}

          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-gradient-to-b from-red-500 to-red-600 py-2.5 text-sm font-medium text-white shadow-lg shadow-red-500/25 transition hover:from-red-600 hover:to-red-700 active:scale-[0.99]"
          >
            ส่งสลิป
          </button>
        </form>
      ) : null}
    </div>
  );
}
