import { useEffect, useState } from "react";

const EVENT = "s2e:cart-count";

/** Cart page calls this on every change so the nav badges update instantly. */
export const broadcastCartCount = (count: number) =>
  window.dispatchEvent(new CustomEvent<number>(EVENT, { detail: count }));

/**
 * Returns the instant (optimistic) count while one is known, and goes back to the
 * server's number as soon as `serverCount` changes.
 */
export const useLiveCartCount = (serverCount: number) => {
  const [live, setLive] = useState<number | null>(null);

  useEffect(() => {
    const onCount = (e: Event) => setLive((e as CustomEvent<number>).detail);
    window.addEventListener(EVENT, onCount);
    return () => window.removeEventListener(EVENT, onCount);
  }, []);

  useEffect(() => {
    setLive(null);
  }, [serverCount]);

  return live ?? serverCount;
};