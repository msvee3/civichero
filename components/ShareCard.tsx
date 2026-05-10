"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";

export type ShareCardType = "pledge" | "hero" | "mirror";

interface ShareCardData {
  type: ShareCardType;
  name?: string;
  city?: string;
  pledgeText?: string;
  heroName?: string;
  heroStory?: string;
  heroCategory?: string;
  mirrorScore?: string;
}

export default function ShareCard({ data }: { data: ShareCardData }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  async function downloadPng() {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = `rethink-heroism-${data.type}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setDownloading(false);
    }
  }

  async function copyImage() {
    if (!cardRef.current) return;
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      alert("Image copied to clipboard!");
    } catch {
      alert("Copy not supported in this browser. Use Download instead.");
    }
  }

  async function webShare() {
    if (!cardRef.current) return;
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], "rethink-heroism.png", { type: "image/png" });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: "Rethink Heroism",
          text: "I just joined the movement. Real heroism is civic courage, not cinema fists.",
          files: [file],
        });
      } else {
        // Fallback: share URL
        await navigator.share({
          title: "Rethink Heroism",
          text: "I just joined the movement. Real heroism is civic courage, not cinema fists.",
          url: window.location.origin,
        });
      }
    } catch {
      // User cancelled or not supported
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {/* The card to capture */}
      <div
        ref={cardRef}
        className="w-full max-w-sm bg-gradient-to-br from-[#3C3489] to-[#1D9E75] text-white rounded-2xl p-6 shadow-xl"
        style={{ fontFamily: "ui-sans-serif, system-ui, sans-serif" }}
      >
        <div className="text-3xl mb-3">⚡</div>
        <p className="text-xs font-bold uppercase tracking-widest opacity-70 mb-2">
          Rethink Heroism
        </p>

        {data.type === "pledge" && (
          <>
            <h2 className="text-xl font-black mb-2">
              {data.name ? `${data.name} took the pledge` : "I took the pledge"}
            </h2>
            {data.city && (
              <p className="text-sm opacity-80 mb-3">📍 {data.city}</p>
            )}
            <p className="text-sm italic opacity-90">
              &ldquo;{data.pledgeText ?? "I pledge to teach by example. Real heroism is civic courage, not cinema fists."}&rdquo;
            </p>
          </>
        )}

        {data.type === "hero" && (
          <>
            <h2 className="text-xl font-black mb-2">
              {data.heroName ?? "A Real Hero"}
            </h2>
            {data.heroCategory && (
              <span className="inline-block px-2 py-0.5 bg-white/20 rounded-full text-xs mb-2">
                {data.heroCategory}
              </span>
            )}
            <p className="text-sm italic opacity-90 line-clamp-3">
              {data.heroStory}
            </p>
          </>
        )}

        {data.type === "mirror" && (
          <>
            <h2 className="text-xl font-black mb-2">Mirror Test Complete</h2>
            {data.mirrorScore && (
              <p className="text-4xl font-black mb-2">{data.mirrorScore}</p>
            )}
            <p className="text-sm opacity-90">
              civic choices out of 5 — ready to be a real hero?
            </p>
          </>
        )}

        <div className="mt-4 pt-4 border-t border-white/20 text-xs opacity-60">
          rethink-heroism.vercel.app
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3 justify-center">
        <button
          onClick={downloadPng}
          disabled={downloading}
          className="px-4 py-2 rounded-lg bg-[#3C3489] text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {downloading ? "Generating…" : "↓ Download PNG"}
        </button>
        <button
          onClick={copyImage}
          className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          Copy Image
        </button>
        <button
          onClick={webShare}
          className="px-4 py-2 rounded-lg bg-[#1D9E75] text-white text-sm font-semibold hover:bg-teal-600 transition-colors"
        >
          Share
        </button>
      </div>
    </div>
  );
}
