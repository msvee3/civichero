import LiveTicker from "@/components/LiveTicker";

const MILESTONES = [
  { key: "totalPledges", label: "Pledges", target: 1000, icon: "✊", color: "bg-[#3C3489]" },
  { key: "totalHeroes", label: "Heroes Nominated", target: 500, icon: "⭐", color: "bg-[#D85A30]" },
  { key: "totalStories", label: "Scenes Reframed", target: 200, icon: "🎬", color: "bg-purple-600" },
  { key: "totalDrawings", label: "Kids' Drawings", target: 300, icon: "🎨", color: "bg-[#1D9E75]" },
  { key: "totalSchools", label: "Schools Joined", target: 50, icon: "🏫", color: "bg-blue-600" },
  { key: "countriesReached", label: "Countries Reached", target: 25, icon: "🌍", color: "bg-amber-600" },
];

async function getStats() {
  try {
    // Server-side fetch using internal route
    const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/stats`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function ImpactPage() {
  const stats = await getStats();

  const tickerItems = [
    "Someone from Mumbai just took the pledge",
    "A hero was nominated in Coimbatore",
    "A child's drawing was submitted from Chennai",
    "A school in Delhi joined the movement",
    "Someone reframed a scene from KGF",
    "A hero from Bangalore was upvoted 42 times",
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <section className="bg-gradient-to-br from-[#1D9E75] to-teal-800 text-white py-16 px-4 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-200 mb-2">Live Dashboard</p>
        <h1 className="text-4xl sm:text-5xl font-black mb-3">Impact Meter</h1>
        <p className="text-white/80 max-w-xl mx-auto">
          The movement grows every day. Here&apos;s what we&apos;ve built together.
        </p>
      </section>

      {/* Live ticker */}
      <LiveTicker items={tickerItems} speed={35} />

      {/* Metrics grid */}
      <section className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {MILESTONES.map((m) => {
            const value = stats?.[m.key] ?? 0;
            const pct = Math.min(100, Math.round((value / m.target) * 100));
            return (
              <div
                key={m.key}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 flex flex-col"
              >
                <span className="text-3xl mb-2">{m.icon}</span>
                <p className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tabular-nums mb-1">
                  {(value as number).toLocaleString()}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{m.label}</p>
                {/* Progress bar */}
                <div className="mt-auto">
                  <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 mb-1">
                    <span>Milestone: {m.target.toLocaleString()}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${m.color} rounded-full transition-all duration-700`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How to move the needle */}
      <section className="bg-gray-50 dark:bg-gray-800 py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white mb-8">
            Help move the needle
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: "✊", label: "Take the pledge", href: "/pledge", color: "text-[#3C3489]" },
              { icon: "⭐", label: "Nominate a hero", href: "/heroes", color: "text-[#D85A30]" },
              { icon: "🏫", label: "Bring your school", href: "/school", color: "text-[#1D9E75]" },
            ].map((a) => (
              <a
                key={a.label}
                href={a.href}
                className={`flex flex-col items-center p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 font-bold hover:shadow-md transition-shadow ${a.color}`}
              >
                <span className="text-4xl mb-2">{a.icon}</span>
                {a.label}
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
