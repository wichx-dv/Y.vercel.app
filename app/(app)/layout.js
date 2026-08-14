import Link from "next/link";
import { requireUser } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";
import { ReceiptIcon, ShieldIcon } from "@/components/Icons";

export default async function AppLayout({ children }) {
  const user = await requireUser();
  const initial = user.name?.trim()?.[0]?.toUpperCase() || "?";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-neutral-200/70 bg-white/80 backdrop-blur-md dark:border-neutral-800/70 dark:bg-neutral-950/80">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-sm">
              <ReceiptIcon className="h-5 w-5" />
            </span>
            <span className="hidden text-sm font-semibold sm:inline">YT Premium</span>
          </Link>

          <nav className="flex items-center gap-1 text-sm">
            <Link
              href="/"
              className="rounded-lg px-3 py-1.5 font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              หน้าแรก
            </Link>
            <Link
              href="/pay"
              className="rounded-lg px-3 py-1.5 font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              จ่ายเงิน
            </Link>
            {user.is_admin ? (
              <Link
                href="/admin"
                className="flex items-center gap-1 rounded-lg px-3 py-1.5 font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                <ShieldIcon className="h-3.5 w-3.5" />
                แอดมิน
              </Link>
            ) : null}

            <div className="ml-2 flex items-center gap-2 border-l border-neutral-200 pl-3 dark:border-neutral-800">
              <span
                title={user.name}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-200 text-xs font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
              >
                {initial}
              </span>
              <LogoutButton />
            </div>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
