import { useCallback, useEffect, useState } from "react";

/** Copies text, and says so for two seconds. */
export function useCopy() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // The browser said no. The address is on the page to copy by hand.
    }
  }, []);

  return [copied, copy] as const;
}
