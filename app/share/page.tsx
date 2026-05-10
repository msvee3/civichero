"use client";

import { useState } from "react";
import { useSession, signIn } from "next-auth/react";
import ShareCard from "@/components/ShareCard";

type Tab = "pledge" | "hero" | "mirror";

export default function SharePage() {
  const { data: session } = useSession();
  const [tab, setTab] = useState<Tab>("pledge");
  const [heroForm, setHeroForm] = useState({ heroName: "", city: "", category: "civic-duty" });
  const [mirrorScore, setMirrorScore] = useState(3);

  const TABS: { value: Tab; label: string }[] = [
    { value: "pledge", label: "Pledge Card" },
    { value: "hero", label: "Hero Card" },
    { value: "mirror", label: "Mirror Test" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#3C3489] dark:text-indigo-400 mb-2">Share</p>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-2">
            Spread the word
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Download a card and share on social media to inspire others.</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-200 dark:bg-gray-800 rounded-xl p-1 mb-8">
          {TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                tab === t.value
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === "pledge" && (
          <div className="space-y-6">
            {!session ? (
              <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 rounded-2xl p-6 text-center">
                <p className="text-sm text-indigo-700 dark:text-indigo-300 mb-4">
                  Sign in to generate a personalized pledge card.
                </p>
                <button onClick={() => signIn("google")}
                  className="px-5 py-2.5 rounded-xl bg-[#3C3489] text-white font-bold hover:bg-indigo-700 transition-colors text-sm">
                  Sign in with Google
                </button>
              </div>
            ) : null}
            <ShareCard
              data={{
                type: "pledge",
                name: session?.user?.name ?? undefined,
                pledgeText: "I pledge to teach by example. Real heroism is civic courage, not cinema fists.",
              }}
            />
          </div>
        )}

        {tab === "hero" && (
          <div className="space-y-5">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-3">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm">Customize the hero card</h3>
              <input
                placeholder="Hero's name"
                value={heroForm.heroName}
                onChange={(e) => setHeroForm({ ...heroForm, heroName: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#3C3489] text-sm"
              />
              <input
                placeholder="City / location"
                value={heroForm.city}
                onChange={(e) => setHeroForm({ ...heroForm, city: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#3C3489] text-sm"
              />
            </div>
            <ShareCard
              data={{
                type: "hero",
                heroName: heroForm.heroName || "A Real Hero",
                city: heroForm.city,
                heroCategory: heroForm.category || "Civic Duty",
              }}
            />
          </div>
        )}

        {tab === "mirror" && (
          <div className="space-y-5">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-3">Your mirror test score</h3>
              <div className="flex items-center gap-4">
                <input type="range" min={0} max={5} value={mirrorScore} onChange={(e) => setMirrorScore(Number(e.target.value))}
                  className="flex-1 accent-[#3C3489]" />
                <span className="text-2xl font-black text-gray-900 dark:text-white w-12 text-center">{mirrorScore}/5</span>
              </div>
            </div>
            <ShareCard
              data={{
                type: "mirror",
                name: session?.user?.name ?? undefined,
                mirrorScore: `${mirrorScore}/5`,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
