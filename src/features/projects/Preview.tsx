import { useEffect, useRef, useState } from "react";
import type { Screen } from "./screens";

// Native lazy loading can fetch several screens below the fold. Keep one row ready.
export function Preview({ screen, defer = false }: { screen: Screen; defer?: boolean }) {
  const img = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(!defer || typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (ready || !defer) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          setReady(true);
        }
      },
      { rootMargin: "220px 0px" },
    );
    observer.observe(img.current!);
    return () => observer.disconnect();
  }, [defer, ready]);
  return (
    <img
      ref={img}
      src={ready || !defer ? screen.preview : undefined}
      width={screen.width}
      height={screen.height}
      decoding="async"
      alt=""
      draggable={false}
    />
  );
}
