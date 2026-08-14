"use client";

import { useState } from "react";
import { UploadIcon } from "./Icons";

export default function FileInput({ id = "slip", name = "slip" }) {
  const [fileName, setFileName] = useState("");

  return (
    <div>
      <label
        htmlFor={id}
        className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 px-4 py-8 text-center transition hover:border-red-300 hover:bg-red-50/40 dark:border-neutral-700 dark:bg-neutral-800/50 dark:hover:border-red-500/40"
      >
        <UploadIcon className="h-6 w-6 text-neutral-400" />
        <span className="max-w-full truncate text-sm text-neutral-500">
          {fileName || "แตะเพื่อเลือกรูปสลิป"}
        </span>
      </label>
      <input
        id={id}
        name={name}
        type="file"
        accept="image/*"
        required
        className="sr-only"
        onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
      />
    </div>
  );
}
