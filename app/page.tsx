import Link from "next/link";
import PledgeCounter from "@/components/PledgeCounter";

const manifestoLines = [
  "In 3 hours of cinema, a child watches 40 fights and zero queues.",
  "The man who returned the wallet.",
  "The woman who reported the pothole.",
  "These are heroes.",
];

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 text-center bg-gradient-to-b from-[#3C3489] via-[#2d2668] to-gray-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[#D85A30] blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-[#1D9E75] blur-3xl" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#1D9E75] mb-6">
            A Civic Movement
          </p>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black leading-tight mb-8">
            Rethink <span className="text-[#D85A30]">Heroism</span>
          </h1>

          <div className="space-y-4 mb-12 max-w-2xl mx-auto">
            {manifestoLines.map((line, i) => (
              <p
                key={i}
                className={`text-lg sm:text-2xl font-semibold leading-snug ${
                  i === 0
                    ? "text-white/90"
                    : i === manifestoLines.length - 1
                    ? "text-[#1D9E75] text-2xl sm:text-3xl font-black"
                    : "text-white/70"
                }`}
              >
                {line}
              </p>
            ))}
          </div>

          <div className="mb-10 bg-white/10 rounded-2xl p-6 inline-block backdrop-blur-sm">
            <PledgeCounter />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/pledge"
              className="px-8 py-4 rounded-xl bg-[#D85A30] text-white font-bold text-lg hover:bg-orange-600 transition-all hover:scale-105 shadow-lg"
            >
              I want this to change →
            </Link>
            <Link
              href="/mirror-test"
              className="px-8 py-4 rounded-xl border-2 border-white/40 text-white font-bold text-lg hover:bg-white/10 transition-all"
            >
              Take the Mirror Test
            </Link>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <svg className="w-6 h-6 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* What is civic heroism */}
      <section className="py-20 px-4 bg-white dark:bg-gray-900">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-4">
            What makes a real hero?
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-12 max-w-2xl mx-auto">
            Not muscles. Not revenge. Not slow-motion explosions. Real heroism is what happens
            when one person decides to do the right thing — even when it&apos;s hard and invisible.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { emoji: "🚶", title: "Keeping the queue", desc: "Standing in line when you could cut. Every time." },
              { emoji: "📢", title: "Reporting wrongdoing", desc: "Speaking up even when silence is safer." },
              { emoji: "🤝", title: "Helping strangers", desc: "A hand offered without expectation of return." },
              { emoji: "💬", title: "Speaking truth", desc: "In meetings. In families. In classrooms." },
              { emoji: "🌱", title: "Protecting the commons", desc: "The park, the pavement, the air — they belong to all of us." },
              { emoji: "⚖️", title: "Acting with integrity", desc: "When no one is watching. Especially then." },
            ].map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-left hover:border-[#3C3489] dark:hover:border-indigo-500 transition-colors"
              >
                <span className="text-3xl mb-3 block">{item.emoji}</span>
                <h3 className="font-bold text-gray-900 dark:text-white mb-1">{item.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cinema vs civic */}
      <section className="py-20 px-4 bg-[#3C3489] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-black mb-4">What does cinema teach children?</h2>
          <p className="text-xl opacity-80 mb-10">Violence is heroic. Revenge is justice. The loudest wins.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
            {[
              { stat: "40", label: "fights per 3-hour film", note: "Average in Indian blockbusters" },
              { stat: "0", label: "queues kept", note: "Queues aren't cinematic. But they're civic." },
              { stat: "7", label: "the age when it starts", note: "Children model what they see" },
            ].map((s) => (
              <div key={s.label} className="bg-white/10 rounded-2xl p-6 backdrop-blur-sm">
                <p className="text-5xl font-black text-[#D85A30] mb-1">{s.stat}</p>
                <p className="font-semibold mb-1">{s.label}</p>
                <p className="text-sm opacity-60">{s.note}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-4 justify-center">
            <Link href="/scene-gallery" className="px-6 py-3 rounded-xl border-2 border-white text-white font-semibold hover:bg-white hover:text-[#3C3489] transition-colors">
              Reframe a scene →
            </Link>
            <Link href="/heroes" className="px-6 py-3 rounded-xl bg-[#1D9E75] text-white font-semibold hover:bg-teal-600 transition-colors">
              Nominate a real hero →
            </Link>
          </div>
        </div>
      </section>

      {/* Join the movement */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-4">Join the movement</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-10">
            Thousands have already pledged to model civic courage for the children in their lives.
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { href: "/pledge", label: "Take the Pledge", icon: "✊", color: "bg-[#3C3489] text-white" },
              { href: "/heroes", label: "Nominate a Hero", icon: "⭐", color: "bg-[#D85A30] text-white" },
              { href: "/kids", label: "Kids Corner", icon: "🎨", color: "bg-[#1D9E75] text-white" },
              { href: "/school", label: "School Mode", icon: "🏫", color: "bg-gray-800 text-white dark:bg-gray-700" },
            ].map((cta) => (
              <Link
                key={cta.href}
                href={cta.href}
                className={`flex flex-col items-center p-6 rounded-2xl font-bold hover:opacity-90 hover:scale-105 transition-all ${cta.color}`}
              >
                <span className="text-3xl mb-2">{cta.icon}</span>
                {cta.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
