"use client";

import { useEffect, useState } from "react";
import { useSession, signIn } from "next-auth/react";
import SceneCard from "@/components/SceneCard";
import type { SceneDoc } from "@/types";

type SortOption = "harmful" | "nuanced" | "overstated" | "discussed" | "recent";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "harmful", label: "Most Harmful" },
  { value: "discussed", label: "Most Discussed" },
  { value: "overstated", label: "Overstated" },
  { value: "recent", label: "Recent" },
];

export default function SceneGalleryPage() {
  const { data: session } = useSession();
  const [scenes, setScenes] = useState<SceneDoc[]>([]);
  const [sort, setSort] = useState<SortOption>("harmful");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ movieTitle: "", sceneDescription: "", childImpactNote: "", alternateEnding: "" });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch(`/api/scenes?sort=${sort}`)
      .then((r) => r.json())
      .then((data) => setScenes(data.scenes ?? []))
      .finally(() => setLoading(false));
  }, [sort]);

  function handleVote(sceneId: string, votes: SceneDoc["votes"]) {
    setScenes((prev) => prev.map((s) => (s.id === sceneId ? { ...s, votes } : s)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session) { signIn("google"); return; }
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/scenes", {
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
      setForm({ movieTitle: "", sceneDescription: "", childImpactNote: "", alternateEnding: "" });
    }
    setSubmitting(false);
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <section className="bg-gradient-to-r from-[#D85A30] to-orange-800 text-white py-16 px-4 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-yellow-300 mb-2">The Reframe Room</p>
        <h1 className="text-4xl sm:text-5xl font-black mb-3">Scene Gallery</h1>
        <p className="text-white/80 max-w-xl mx-auto mb-6">
          Real scenes. Real impact on children. Reimagined with civic heroism.
        </p>
        <button
          onClick={() => session ? setShowForm(true) : signIn("google")}
          className="px-6 py-3 rounded-xl bg-white text-[#D85A30] font-bold hover:bg-yellow-50 transition-colors"
        >
          + Submit a Scene
        </button>
      </section>

      {success && (
        <div className="max-w-5xl mx-auto mt-4 px-4">
          <div className="bg-green-50 dark:bg-green-900/30 border border-green-300 dark:border-green-700 rounded-xl p-4 text-green-800 dark:text-green-300 text-sm font-medium">
            ✓ Scene submitted! It will appear after review. Thank you.
          </div>
        </div>
      )}

      {/* Sort filter */}
      <div className="max-w-5xl mx-auto px-4 pt-8">
        <div className="flex flex-wrap gap-2">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSort(opt.value)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                sort === opt.value
                  ? "bg-[#D85A30] text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scene grid */}
      <section className="max-w-5xl mx-auto px-4 py-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
            ))}
          </div>
        ) : scenes.length === 0 ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400">
            <p className="text-5xl mb-4">🎬</p>
            <p className="text-lg font-semibold">No scenes yet. Submit the first one!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {scenes.map((scene) => (
              <SceneCard key={scene.id} scene={scene} onVote={handleVote} />
            ))}
          </div>
        )}
      </section>

      {/* Submit scene modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-8 overflow-y-auto" onClick={() => setShowForm(false)}>
          <div
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-black text-gray-900 dark:text-white mb-5">Submit a Scene</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required placeholder="Movie title *" value={form.movieTitle} onChange={(e) => setForm({ ...form, movieTitle: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#D85A30]" />
              <textarea required rows={3} placeholder="Describe the scene *" value={form.sceneDescription} onChange={(e) => setForm({ ...form, sceneDescription: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#D85A30] resize-none" />
              <textarea required rows={2} placeholder="What impact does this have on a child? *" value={form.childImpactNote} onChange={(e) => setForm({ ...form, childImpactNote: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#D85A30] resize-none" />
              <textarea required rows={2} placeholder="How could this scene end with civic heroism instead? *" value={form.alternateEnding} onChange={(e) => setForm({ ...form, alternateEnding: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#D85A30] resize-none" />
              {error && <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>}
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-[#D85A30] text-white font-bold hover:bg-orange-600 disabled:opacity-50 transition-colors">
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
