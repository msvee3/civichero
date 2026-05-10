"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession, signIn } from "next-auth/react";
import HeroCard from "@/components/HeroCard";
import type { HeroDoc, HeroCategory } from "@/types";

const CATEGORIES: { value: HeroCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "civic-duty", label: "Civic Duty" },
  { value: "honesty", label: "Honesty" },
  { value: "kindness", label: "Kindness" },
  { value: "courage", label: "Courage" },
  { value: "environment", label: "Environment" },
];

export default function HeroesPage() {
  const { data: session } = useSession();
  const [heroes, setHeroes] = useState<HeroDoc[]>([]);
  const [category, setCategory] = useState<HeroCategory | "all">("all");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ heroName: "", city: "", country: "", story: "", category: "civic-duty" as HeroCategory });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const fetchHeroes = useCallback(async (cat: HeroCategory | "all") => {
    setLoading(true);
    const url = cat === "all" ? "/api/heroes" : `/api/heroes?category=${cat}`;
    const res = await fetch(url);
    const data = await res.json();
    setHeroes(data.heroes ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchHeroes(category); }, [category, fetchHeroes]);

  function handleUpvote(heroId: string, newCount: number, hasUpvoted: boolean) {
    setHeroes((prev) =>
      prev.map((h) =>
        h.id === heroId
          ? {
              ...h,
              upvotes: newCount,
              upvotedBy: hasUpvoted
                ? [...h.upvotedBy, session!.user.id]
                : h.upvotedBy.filter((uid) => uid !== session!.user.id),
            }
          : h
      )
    );
  }

  async function handleNominate(e: React.FormEvent) {
    e.preventDefault();
    if (!session) { signIn("google"); return; }
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/heroes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Submission failed");
    } else {
      setSuccess(true);
      setShowForm(false);
      setForm({ heroName: "", city: "", country: "", story: "", category: "civic-duty" });
    }
    setSubmitting(false);
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <section className="bg-gradient-to-r from-[#3C3489] to-[#2d2668] text-white py-16 px-4 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-[#1D9E75] mb-2">Hall of Fame</p>
        <h1 className="text-4xl sm:text-5xl font-black mb-3">Real Heroes Wall</h1>
        <p className="text-white/70 max-w-xl mx-auto mb-6">
          These are the unsung heroes — the people who did the right thing when no one was watching.
        </p>
        <button
          onClick={() => session ? setShowForm(true) : signIn("google")}
          className="px-6 py-3 rounded-xl bg-[#D85A30] text-white font-bold hover:bg-orange-600 transition-colors"
        >
          + Nominate a Hero
        </button>
      </section>

      {success && (
        <div className="max-w-4xl mx-auto mt-4 px-4">
          <div className="bg-green-50 dark:bg-green-900/30 border border-green-300 dark:border-green-700 rounded-xl p-4 text-green-800 dark:text-green-300 text-sm font-medium">
            ✓ Hero nominated! It will appear after review. Thank you.
          </div>
        </div>
      )}

      {/* Category filter */}
      <div className="max-w-5xl mx-auto px-4 pt-8">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                category === cat.value
                  ? "bg-[#3C3489] text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hero grid */}
      <section className="max-w-5xl mx-auto px-4 py-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
            ))}
          </div>
        ) : heroes.length === 0 ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400">
            <p className="text-5xl mb-4">⭐</p>
            <p className="text-lg font-semibold">No heroes yet in this category.</p>
            <p className="text-sm mt-1">Be the first to nominate one.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {heroes.map((hero) => (
              <HeroCard key={hero.id} hero={hero} onUpvote={handleUpvote} />
            ))}
          </div>
        )}
      </section>

      {/* Nomination modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-8 overflow-y-auto" onClick={() => setShowForm(false)}>
          <div
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-black text-gray-900 dark:text-white mb-5">Nominate a Real Hero</h2>
            <form onSubmit={handleNominate} className="space-y-4">
              <input required placeholder="Hero's name *" value={form.heroName} onChange={(e) => setForm({ ...form, heroName: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#3C3489]" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#3C3489]" />
                <input placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#3C3489]" />
              </div>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as HeroCategory })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#3C3489]">
                {CATEGORIES.filter((c) => c.value !== "all").map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
              <textarea required rows={4} placeholder="What did this person do? Tell their story... *"
                value={form.story} onChange={(e) => setForm({ ...form, story: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#3C3489] resize-none" />
              {error && <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>}
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-[#3C3489] text-white font-bold hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                  {submitting ? "Submitting…" : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
