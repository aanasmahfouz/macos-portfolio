import React, { useEffect, useRef } from "react";

const defaultEvents = ["mousedown", "touchstart"];

export function useClickOutside(
  ref: React.RefObject<HTMLElement | null>,
  onClickOutside: (event: Event) => void,
  excludeRefs: (React.RefObject<HTMLElement | null> | null | undefined)[] = [],
  events: string[] = defaultEvents
) {
  const savedCallback = useRef(onClickOutside);
  const savedExcludeRefs = useRef(excludeRefs);

  useEffect(() => {
    savedCallback.current = onClickOutside;
  }, [onClickOutside]);

  useEffect(() => {
    savedExcludeRefs.current = excludeRefs;
  });

  useEffect(() => {
    const handler = (event: Event) => {
      for (const excludeRef of savedExcludeRefs.current) {
        const excludeEl = excludeRef?.current;
        if (excludeEl && excludeEl.contains(event.target as Node)) return;
      }

      const el = ref.current;
      if (!el || el.contains(event.target as Node)) return;

      savedCallback.current(event);
    };

    for (const eventName of events) {
      document.addEventListener(eventName, handler);
    }

    return () => {
      for (const eventName of events) {
        document.removeEventListener(eventName, handler);
      }
    };
  }, [events, ref]);
}
