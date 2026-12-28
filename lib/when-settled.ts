/**
 * Runs something once the page has loaded and gone quiet, for work the first
 * screen doesn't need. Returns a way to call it off.
 */
export function whenSettled(run: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const start = () => {
    timer = setTimeout(run, 600);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
  return () => {
    clearTimeout(timer);
    window.removeEventListener("load", start);
  };
}
