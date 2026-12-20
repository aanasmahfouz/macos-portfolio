import { useEffect, useRef } from "react";

export function useInterval(callback: () => void, delay?: number | null) {
  const savedCallback = useRef<() => void>(() => {});

  useEffect(() => {
    savedCallback.current = callback;
  });

  useEffect(() => {
    if (delay !== null && delay !== undefined) {
      const interval = setInterval(() => savedCallback.current(), delay);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [delay]);
}
