"use client";

import { use, useEffect, useState, useRef } from "react";
import { useSession, signIn } from "next-auth/react";
import type { PledgeDoc, SchoolDoc } from "@/types";

interface Props {
  params: Promise<{ schoolId: string }>;
}

export default function SchoolPledgePage({ params }: Props) {
  const { schoolId } = use(params);
  const { data: session } = useSession();
  const [school, setSchool] = useState<SchoolDoc | null>(null);
  const [pledges, setPledges] = useState<PledgeDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const [signed, setSigned] = useState(false);
  const [error, setError] = useState("");
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function load() {
      const [schoolRes, pledgesRes] = await Promise.all([
        fetch(`/api/schools/${schoolId}`),
        fetch(`/api/schools/${schoolId}/pledges`),
      ]);
      const schoolData = await schoolRes.json();
      const pledgesData = await pledgesRes.json();
      setSchool(schoolData.school ?? null);
      setPledges(pledgesData.pledges ?? []);
      setLoading(false);
    }
    load();
  }, [schoolId]);

  async function handleSign() {
    if (!session) { signIn("google"); return; }
    setSigning(true);
    setError("");
    const res = await fetch(`/api/schools/${schoolId}/pledges`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to sign pledge");
    } else {
      setSigned(true);
      setPledges((prev) => [data.pledge, ...prev]);
    }
    setSigning(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-pulse text-gray-400 dark:text-gray-600 text-lg">Loading…</div>
      </div>
    );
  }

  if (!school) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-5xl mb-4">🏫</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">School not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-700 to-indigo-800 text-white py-16 px-4 text-center no-print">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-200 mb-2">School Pledge</p>
        <h1 className="text-3xl sm:text-4xl font-black mb-2">{school.schoolName}</h1>
        <p className="text-white/70 text-sm">
          Organised by {school.teacherName}{school.city ? ` · ${school.city}` : ""}
        </p>
        <p className="text-white/50 text-xs mt-2">{pledges.length} students pledged</p>
      </section>

      {/* Pledge section */}
      <section className="max-w-2xl mx-auto px-4 py-10 no-print">
        <div className="bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800 rounded-2xl p-6 mb-8">
          <p className="text-gray-800 dark:text-gray-200 italic text-base leading-relaxed text-center">
            &ldquo;I pledge to teach by example. I will be a civic hero — not a cinema hero.
            I will report, not retaliate. I will stand up, not stand by. I will build, not break.&rdquo;
          </p>
        </div>

        {signed ? (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-xl p-4 text-green-800 dark:text-green-300 text-sm font-medium text-center mb-6">
            ✓ You&apos;ve signed the pledge! Thank you.
          </div>
        ) : (
          <div className="text-center mb-8">
            {!session ? (
              <>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Sign in to add your name to the pledge.</p>
                <button onClick={() => signIn("google")}
                  className="px-6 py-3 rounded-xl bg-[#3C3489] text-white font-bold hover:bg-indigo-700 transition-colors">
                  Sign in &amp; Sign the Pledge
                </button>
              </>
            ) : (
              <>
                {error && <p className="text-red-600 dark:text-red-400 text-sm mb-3">{error}</p>}
                <button onClick={handleSign} disabled={signing}
                  className="px-8 py-3 rounded-xl bg-[#D85A30] text-white font-bold hover:bg-orange-600 disabled:opacity-50 transition-colors text-lg">
                  {signing ? "Signing…" : "✊ Sign the Pledge"}
                </button>
              </>
            )}
          </div>
        )}

        {/* Pledge wall */}
        <h2 className="text-lg font-black text-gray-900 dark:text-white mb-4">Signatories ({pledges.length})</h2>
        {pledges.length === 0 ? (
          <p className="text-gray-400 dark:text-gray-600 text-sm text-center py-8">Be the first to sign!</p>
        ) : (
          <div className="space-y-2 mb-10">
            {pledges.map((p) => (
              <div key={p.id} className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3">
                <span className="text-[#3C3489] dark:text-indigo-400 font-black text-lg">✊</span>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">{p.userName}</p>
                  {p.city && <p className="text-xs text-gray-500 dark:text-gray-400">{p.city}{p.country ? `, ${p.country}` : ""}</p>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Print button */}
        <div className="text-center no-print">
          <button
            onClick={() => window.print()}
            className="px-6 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            🖨️ Print Certificate / List
          </button>
        </div>
      </section>

      {/* Print-only certificate */}
      <div ref={printRef} className="hidden print:block p-12">
        <div className="border-4 border-gray-900 rounded-2xl p-10 text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-widest font-bold mb-2">Rethink Heroism — School Pledge</p>
          <h1 className="text-3xl font-black mb-1">{school.schoolName}</h1>
          <p className="text-sm mb-8">Organised by {school.teacherName}{school.city ? ` · ${school.city}` : ""}</p>
          <p className="text-base italic mb-8">
            &ldquo;I pledge to teach by example. I will be a civic hero — not a cinema hero.
            I will report, not retaliate. I will stand up, not stand by. I will build, not break.&rdquo;
          </p>
          <p className="text-sm font-bold mb-4">Signatories ({pledges.length})</p>
          <div className="text-sm text-left columns-2 gap-4">
            {pledges.map((p) => (
              <p key={p.id} className="mb-1">✊ {p.userName}{p.city ? ` (${p.city})` : ""}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
