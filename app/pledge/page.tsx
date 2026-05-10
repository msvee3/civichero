"use client";

import { useSession, signIn } from "next-auth/react";
import { useEffect, useState, useCallback } from "react";
import PledgeCounter from "@/components/PledgeCounter";
import ShareCard from "@/components/ShareCard";
import type { PledgeDoc } from "@/types";

const PLEDGE_TEXT =
  "I pledge to teach by example. Real heroism is civic courage, not cinema fists.";

export default function PledgePage() {
  const { data: session, status } = useSession();
  const [pledgeTaken, setPledgeTaken] = useState(false);
  const [pledgeDate, setPledgeDate] = useState<string | null>(null);
  const [pledges, setPledges] = useState<PledgeDoc[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [error, setError] = useState("");
  const [showShare, setShowShare] = useState(false);

  const fetchPledges = useCallback(async (p: number) => {
    const res = await fetch(`/api/pledge?page=${p}`);
    const data = await res.json();
    setPledges((prev) => (p === 1 ? data.pledges : [...prev, ...data.pledges]));
    setPage(p);
  }, []);

  useEffect(() => {
    fetchPledges(1);
  }, [fetchPledges]);

  // Check if user has pledged
  useEffect(() => {
    if (!session?.user?.email) return;
    fetch(`/api/users/me`)
      .then((r) => r.json())
      .then((data) => {
        if (data.pledgeTaken) {
          setPledgeTaken(true);
          setPledgeDate(data.pledgeDate);
        }
      })
      .catch(() => {});
  }, [session]);

  async function handlePledge() {
    if (!session) { signIn("google"); return; }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/pledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city, country, isPublic: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409) {
          setPledgeTaken(true);
        } else {
          setError(data.error ?? "Something went wrong");
        }
        return;
      }
      setPledgeTaken(true);
      setPledgeDate(new Date().toISOString());
      setShowShare(true);
      fetchPledges(1);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#3C3489] to-[#2d2668] text-white py-20 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-[#1D9E75] mb-4">The Pledge</p>
          <blockquote className="text-2xl sm:text-3xl lg:text-4xl font-black leading-tight mb-8">
            &ldquo;{PLEDGE_TEXT}&rdquo;
          </blockquote>
          <PledgeCounter label="heroes have pledged" />
        </div>
      </section>

      {/* Pledge action */}
      <section className="py-12 px-4">
        <div className="max-w-xl mx-auto">
          {status === "loading" ? (
            <div className="animate-pulse space-y-3">
              <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl" />
              <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl" />
            </div>
          ) : !session ? (
            <div className="text-center bg-gray-50 dark:bg-gray-800 rounded-2xl p-8">
              <p className="text-lg text-gray-700 dark:text-gray-300 mb-4">
                Sign in to take the pledge and join the movement.
              </p>
              <button
                onClick={() => signIn("google")}
                className="px-6 py-3 rounded-xl bg-[#3C3489] text-white font-bold hover:bg-indigo-700 transition-colors"
              >
                Sign in with Google
              </button>
            </div>
          ) : pledgeTaken ? (
            <div className="text-center bg-gray-50 dark:bg-gray-800 rounded-2xl p-8">
              <p className="text-4xl mb-4">✊</p>
              <h2 className="text-2xl font-black text-[#1D9E75] mb-2">You&apos;ve pledged!</h2>
              {pledgeDate && (
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                  On {new Date(pledgeDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              )}
              <button
                onClick={() => setShowShare(true)}
                className="px-5 py-2 rounded-lg bg-[#3C3489] text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
              >
                Share your pledge card
              </button>
            </div>
          ) : (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-8">
              <h2 className="text-xl font-black text-gray-900 dark:text-white mb-6 text-center">
                Ready to pledge?
              </h2>
              <div className="space-y-4 mb-6">
                <input
                  type="text"
                  placeholder="Your city (optional)"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#3C3489]"
                />
                <input
                  type="text"
                  placeholder="Your country (optional)"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#3C3489]"
                />
              </div>
              {error && <p className="text-red-600 dark:text-red-400 text-sm mb-3">{error}</p>}
              <button
                onClick={handlePledge}
                disabled={submitting}
                className="w-full py-4 rounded-xl bg-[#D85A30] text-white font-black text-lg hover:bg-orange-600 disabled:opacity-50 transition-colors"
              >
                {submitting ? "Taking the pledge…" : "✊ I pledge"}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Share card modal */}
      {showShare && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4" onClick={() => setShowShare(false)}>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 text-center">Share your pledge</h3>
            <ShareCard
              data={{
                type: "pledge",
                name: session?.user?.name ?? undefined,
                city: city || undefined,
                pledgeText: PLEDGE_TEXT,
              }}
            />
            <button onClick={() => setShowShare(false)} className="mt-4 w-full py-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
              Close
            </button>
          </div>
        </div>
      )}

      {/* Live pledge wall */}
      <section className="py-12 px-4 border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-6 text-center">
            Recent pledges
          </h2>
          {pledges.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400">Be the first to pledge!</p>
          ) : (
            <div className="space-y-3">
              {pledges.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-700"
                >
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{p.userName}</p>
                    {(p.city || p.country) && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        📍 {[p.city, p.country].filter(Boolean).join(", ")}
                      </p>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap ml-4">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
          {pledges.length >= 50 && (
            <button
              onClick={() => { setLoading(true); fetchPledges(page + 1).finally(() => setLoading(false)); }}
              disabled={loading}
              className="mt-6 w-full py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 transition-colors"
            >
              {loading ? "Loading…" : "Load more"}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
