"use client";

import { useEffect, useState, useRef } from "react";
import { useSession, signIn } from "next-auth/react";
import Image from "next/image";
import type { DrawingDoc } from "@/types";

const MAX_MB = 1;
const MAX_BYTES = MAX_MB * 1024 * 1024;

export default function KidsPage() {
  const { data: session } = useSession();
  const [drawings, setDrawings] = useState<DrawingDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ childName: "", childAge: "", caption: "" });
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/drawings")
      .then((r) => r.json())
      .then((data) => setDrawings(data.drawings ?? []))
      .finally(() => setLoading(false));
  }, []);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setError(`Image must be under ${MAX_MB} MB`);
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session) { signIn("google"); return; }
    if (!preview) { setError("Please select an image"); return; }
    setSubmitting(true);
    setError("");

    // Double-check size on base64
    const base64 = preview.replace(/^data:image\/\w+;base64,/, "");
    const bytes = Math.ceil((base64.length * 3) / 4);
    if (bytes > MAX_BYTES) {
      setError("Image must be under 1 MB");
      setSubmitting(false);
      return;
    }

    const res = await fetch("/api/drawings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        childName: form.childName,
        childAge: parseInt(form.childAge, 10) || 0,
        caption: form.caption,
        imageUrl: preview,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Upload failed");
    } else {
      setSuccess(true);
      setShowForm(false);
      setPreview(null);
      setForm({ childName: "", childAge: "", caption: "" });
    }
    setSubmitting(false);
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <section className="bg-gradient-to-br from-[#1D9E75] to-teal-700 text-white py-16 px-4 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-yellow-300 mb-2">Kids Corner</p>
        <h1 className="text-4xl sm:text-5xl font-black mb-3">My Hero 🎨</h1>
        <p className="text-white/80 max-w-2xl mx-auto mb-6">
          Children see the world honestly. Ask your child: <em>&ldquo;Who is your hero and why?&rdquo;</em> — then let them draw it.
          Upload their artwork and inspire the movement.
        </p>
        <button
          onClick={() => session ? setShowForm(true) : signIn("google")}
          className="px-6 py-3 rounded-xl bg-white text-[#1D9E75] font-bold hover:bg-yellow-50 transition-colors"
        >
          + Upload a Drawing
        </button>
      </section>

      {/* Parent explainer */}
      <section className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-teal-50 dark:bg-teal-900/20 rounded-2xl border border-teal-200 dark:border-teal-800 p-6">
          <h2 className="text-lg font-black text-teal-800 dark:text-teal-200 mb-3">For Parents</h2>
          <p className="text-sm text-teal-700 dark:text-teal-300 leading-relaxed">
            Ask your child the question: <strong>&ldquo;Who is a hero — someone who fights, or someone who helps?&rdquo;</strong>
            Let the conversation unfold naturally. Then give them paper, crayons, and ask them to draw their hero.
            Upload the drawing here (it will be reviewed before appearing in the gallery).
          </p>
        </div>
      </section>

      {success && (
        <div className="max-w-3xl mx-auto px-4 mb-6">
          <div className="bg-green-50 dark:bg-green-900/30 border border-green-300 dark:border-green-700 rounded-xl p-4 text-green-800 dark:text-green-300 text-sm font-medium">
            ✓ Drawing submitted! It will appear in the gallery after review. Thank you!
          </div>
        </div>
      )}

      {/* Gallery */}
      <section className="max-w-5xl mx-auto px-4 pb-12">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-6">Gallery</h2>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="aspect-square rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
            ))}
          </div>
        ) : drawings.length === 0 ? (
          <div className="text-center py-16 text-gray-500 dark:text-gray-400">
            <p className="text-5xl mb-4">🎨</p>
            <p className="text-lg font-semibold">No drawings yet. Be the first!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {drawings.map((d) => (
              <div key={d.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="aspect-square relative">
                  <Image
                    src={d.imageUrl}
                    alt={d.caption}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                </div>
                <div className="p-3">
                  <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{d.childName}, {d.childAge}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mt-0.5">{d.caption}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Upload modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-8 overflow-y-auto" onClick={() => setShowForm(false)}>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-lg shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-black text-gray-900 dark:text-white mb-5">Upload a Drawing</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required placeholder="Child's name *" value={form.childName} onChange={(e) => setForm({ ...form, childName: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
              <input type="number" min={1} max={18} placeholder="Child's age *" value={form.childAge} onChange={(e) => setForm({ ...form, childAge: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
              <input required placeholder="Caption — what did your child say about their hero? *" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#1D9E75]" />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Drawing image (max 1 MB)
                </label>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleFile}
                  className="w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 dark:file:bg-teal-900 dark:file:text-teal-300 hover:file:bg-teal-100 transition-colors" />
              </div>
              {preview && (
                <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                  <Image src={preview} alt="Preview" fill className="object-contain" />
                </div>
              )}
              {error && <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>}
              <div className="flex gap-3">
                <button type="button" onClick={() => { setShowForm(false); setPreview(null); }}
                  className="flex-1 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-[#1D9E75] text-white font-bold hover:bg-teal-600 disabled:opacity-50 transition-colors">
                  {submitting ? "Uploading…" : "Upload"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
