import { createContext, useContext, useEffect, type RefObject } from "react";

/**
 * Lets something else run a cover's clock, such as the film on the home page.
 * Without it a cover starts at the beginning and plays while it's on screen.
 */
export const CoverTime = createContext<{
  /** The second to start at. */
  from: number;
  /** Draw one frame, then wait. */
  hold: boolean;
} | null>(null);

export const useCoverTime = () => useContext(CoverTime);

/**
 * Gives the graphics memory back when a cover goes. Browsers only keep a few
 * of these alive, and drop the oldest without asking.
 */
export function useLetGo(ref: RefObject<HTMLCanvasElement>) {
  useEffect(() => {
    const canvas = ref.current;
    return () => {
      // Later, and only if it's really gone: React may just be rehearsing.
      setTimeout(() => {
        if (!canvas || canvas.isConnected) return;
        canvas
          .getContext("webgl2")
          ?.getExtension("WEBGL_lose_context")
          ?.loseContext();
      });
    };
  }, [ref]);
}
