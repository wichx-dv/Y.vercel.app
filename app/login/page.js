import { ReceiptIcon, UserIcon, LockIcon } from "@/components/Icons";
import { loginAction } from "./actions";

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  const hasError = sp?.error;

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-lg shadow-red-500/20">
            <ReceiptIcon className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">ค่าสมาชิก YouTube Premium</h1>
            <p className="text-sm text-neutral-500">เข้าสู่ระบบเพื่อดูสถานะการจ่ายเงินของคุณ</p>
          </div>
        </div>

        <div className="rounded-3xl border border-neutral-200/70 bg-white p-8 shadow-xl shadow-neutral-900/5 dark:border-neutral-800 dark:bg-neutral-900">
          {hasError ? (
            <p className="mb-5 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
              username หรือ password ไม่ถูกต้อง
            </p>
          ) : null}

          <form action={loginAction} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-600 dark:text-neutral-300" htmlFor="username">
                username
              </label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  id="username"
                  name="username"
                  autoComplete="username"
                  required
                  className="w-full rounded-xl border border-neutral-300 bg-transparent py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-neutral-700"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-600 dark:text-neutral-300" htmlFor="password">
                password
              </label>
              <div className="relative">
                <LockIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-neutral-300 bg-transparent py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-neutral-700"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-b from-red-500 to-red-600 py-2.5 text-sm font-medium text-white shadow-lg shadow-red-500/25 transition hover:from-red-600 hover:to-red-700 active:scale-[0.99]"
            >
              เข้าสู่ระบบ
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
