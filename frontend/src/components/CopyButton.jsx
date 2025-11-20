import React, { useState } from "react";

export default function CopyButton({ text }) {
  const [done, setDone] = useState(false);

  const handle = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {
      alert("Copy failed");
    }
  };

  return (
    <button
      onClick={handle}
      className="px-2 py-1 border rounded text-sm hover:bg-slate-50"
      title="Copy"
    >
      {done ? "Copied" : "Copy"}
    </button>
  );
}
