"use client";

interface LiveTickerProps {
  items: string[];
  speed?: number; // seconds for one full cycle
}

export default function LiveTicker({ items, speed = 40 }: LiveTickerProps) {
  if (!items.length) return null;

  // Duplicate items so the animation loops seamlessly
  const doubled = [...items, ...items];

  return (
    <div className="w-full overflow-hidden bg-[#3C3489] dark:bg-indigo-900 text-white py-2 select-none">
      <div
        className="flex gap-8 w-max ticker-track"
        style={{ animationDuration: `${speed}s` }}
      >
        {doubled.map((item, i) => (
          <span key={i} className="whitespace-nowrap text-sm font-medium px-4">
            <span className="text-[#1D9E75] mr-2">✦</span>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
