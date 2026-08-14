import { destroySession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { LogOutIcon } from "./Icons";

export default function LogoutButton() {
  async function logout() {
    "use server";
    await destroySession();
    redirect("/login");
  }

  return (
    <form action={logout}>
      <button
        type="submit"
        title="ออกจากระบบ"
        className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
      >
        <LogOutIcon className="h-4 w-4" />
      </button>
    </form>
  );
}
