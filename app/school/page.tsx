"use client";

import { useState } from "react";
import { useSession, signIn } from "next-auth/react";
import { v4 as uuidv4 } from "uuid";

export default function SchoolPage() {
  const { data: session } = useSession();
  const [form, setForm] = useState({ schoolName: "", city: "", teacherName: "", studentCount: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdId, setCreatedId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session) { signIn("google"); return; }
    setSubmitting(true);
    setError("");
    const schoolId = uuidv4();
    const res = await fetch(`/api/schools/${schoolId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        schoolName: form.schoolName,
        city: form.city,
        teacherName: form.teacherName,
        studentCount: parseInt(form.studentCount, 10) || 0,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to register school");
    } else {
      setCreatedId(data.school?.id ?? schoolId);
    }
    setSubmitting(false);
  }

  const pledgeUrl = createdId ? `${typeof window !== "undefined" ? window.location.origin : ""}/school/pledge/${createdId}` : "";

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-700 to-indigo-800 text-white py-16 px-4 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-200 mb-2">Schools Programme</p>
        <h1 className="text-4xl sm:text-5xl font-black mb-3">Bring Your School</h1>
        <p className="text-white/80 max-w-xl mx-auto">
          Register your school, get a dedicated pledge page, and rally your students to rethink heroism together.
        </p>
      </section>

      <section className="max-w-2xl mx-auto px-4 py-12">
        {createdId ? (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-2xl p-8 text-center">
            <p className="text-4xl mb-4">🏫</p>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-3">School Registered!</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Share this link with your students and parents to collect pledges:
            </p>
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center gap-3 mb-4">
              <span className="flex-1 text-sm text-gray-800 dark:text-gray-200 font-mono break-all">{pledgeUrl}</span>
              <button
                onClick={() => navigator.clipboard.writeText(pledgeUrl)}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-[#3C3489] text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
              >
                Copy
              </button>
            </div>
            <a
              href={`/school/pledge/${createdId}`}
              className="inline-block px-6 py-3 rounded-xl bg-[#3C3489] text-white font-bold hover:bg-indigo-700 transition-colors"
            >
              View Pledge Page →
            </a>
          </div>
        ) : (
          <>
            {/* Why join section */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
              {[
                { icon: "📊", title: "Track pledges", desc: "See how many students have committed to civic heroism." },
                { icon: "🖨️", title: "Print certificates", desc: "Download and print certificates for each student." },
                { icon: "🌍", title: "Join the map", desc: "Your school appears in our global school counter." },
              ].map((item) => (
                <div key={item.title} className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-5 text-center border border-gray-200 dark:border-gray-700">
                  <p className="text-3xl mb-2">{item.icon}</p>
                  <p className="font-bold text-gray-900 dark:text-white text-sm mb-1">{item.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Registration form */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 sm:p-8">
              <h2 className="text-xl font-black text-gray-900 dark:text-white mb-6">Register your school</h2>
              {!session ? (
                <div className="text-center py-6">
                  <p className="text-gray-500 dark:text-gray-400 mb-4 text-sm">You need to sign in to register a school.</p>
                  <button onClick={() => signIn("google")}
                    className="px-5 py-2.5 rounded-xl bg-[#3C3489] text-white font-bold hover:bg-indigo-700 transition-colors">
                    Sign in with Google
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input required placeholder="School name *" value={form.schoolName} onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#3C3489]" />
                  <input required placeholder="Teacher / organiser name *" value={form.teacherName} onChange={(e) => setForm({ ...form, teacherName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#3C3489]" />
                  <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#3C3489]" />
                  <input type="number" min={1} placeholder="Approx. number of students" value={form.studentCount} onChange={(e) => setForm({ ...form, studentCount: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#3C3489]" />
                  {error && <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>}
                  <button type="submit" disabled={submitting}
                    className="w-full py-3 rounded-xl bg-[#3C3489] text-white font-bold hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                    {submitting ? "Registering…" : "Register School →"}
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
