"use client";

import { useEffect, useRef, useState } from "react";

interface PledgeCounterProps {
  className?: string;
  label?: string;
}

export default function PledgeCounter({
  className = "",
  label = "pledges taken",
}: PledgeCounterProps) {
  const [count, setCount] = useState(0);
  const [display, setDisplay] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((data) => setCount(data.totalPledges ?? 0))
      .catch(() => {});
  }, []);

  // Animate count-up
  useEffect(() => {
    if (count === 0) return;
    const duration = 1200;
    const start = performance.now();
    const from = display;

    function step(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.floor(from + (count - from) * eased));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      }
    }

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <span className="text-5xl sm:text-6xl font-black text-[#3C3489] dark:text-indigo-400 tabular-nums">
        {display.toLocaleString()}
      </span>
      <span className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}
