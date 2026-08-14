"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { CheckCircleIcon, AlertIcon } from "./Icons";

// ใช้ key={status} จากฝั่งที่เรียกใช้ เพื่อให้ component นี้ mount ใหม่ทุกครั้งที่ status เปลี่ยน
export default function Toast({ status }) {
  const [visible, setVisible] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      router.replace(pathname);
    }, 3000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!status || !visible) return null;

  const isSuccess = status === "success";

  return (
    <div className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <div
        className={`toast-pop flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${
          isSuccess ? "bg-emerald-600" : "bg-red-600"
        }`}
      >
        {isSuccess ? <CheckCircleIcon className="h-4.5 w-4.5" /> : <AlertIcon className="h-4.5 w-4.5" />}
        {isSuccess ? "บันทึกสำเร็จ" : "บันทึกไม่สำเร็จ กรุณาลองใหม่"}
      </div>
    </div>
  );
}
