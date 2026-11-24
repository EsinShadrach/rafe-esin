"use client";

import { Check, Copy } from "lucide-react";
import React from "react";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // Clipboard blocked (insecure context, denied permission) — the mailto
      // link and the visible address are still there to fall back on.
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Email address copied" : `Copy ${email} to clipboard`}
      className="flex items-center justify-between w-full px-6 py-6 text-left transition-all duration-300 bg-white border border-black group hover:-translate-y-1 hover:translate-x-1"
    >
      <span className="text-base font-semibold break-all md:text-xl">
        {email}
      </span>
      <span className="ml-4 shrink-0">
        {copied ? (
          <Check className="w-6 h-6" />
        ) : (
          <Copy className="w-6 h-6 transition-transform duration-300 group-hover:scale-110" />
        )}
      </span>
    </button>
  );
}
