"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface Scenario {
  id: number;
  question: string;
  optionA: { label: string; type: "cinema" };
  optionB: { label: string; type: "civic" };
  reflection: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: 0,
    question: "A gang member insults your friend in public. What do you do?",
    optionA: { label: "Confront them physically and teach them a lesson.", type: "cinema" },
    optionB: { label: "Document the incident and report it to authorities.", type: "civic" },
    reflection: "Escalation creates danger. Documentation creates accountability.",
  },
  {
    id: 1,
    question: "You see someone cutting the queue at the hospital registration desk.",
    optionA: { label: "Let it go — it's not worth the fight.", type: "cinema" },
    optionB: { label: "Politely but firmly point it out to the staff.", type: "civic" },
    reflection: "Silence enables injustice. Speaking up is civic courage.",
  },
  {
    id: 2,
    question: "A colleague is taking credit for your team's work in the meeting.",
    optionA: { label: "Confront them angrily in front of everyone.", type: "cinema" },
    optionB: { label: "Calmly clarify the facts and assert your team's contribution.", type: "civic" },
    reflection: "Anger feels powerful. Clarity is power.",
  },
  {
    id: 3,
    question: "You witness a shopkeeper overcharging an elderly person.",
    optionA: { label: "Threaten the shopkeeper to make them back off.", type: "cinema" },
    optionB: { label: "Help the elderly person and escalate to consumer protection.", type: "civic" },
    reflection: "Threats are temporary. Systems create lasting change.",
  },
  {
    id: 4,
    question: "Your child sees a classmate being bullied. What do you tell them?",
    optionA: { label: '"Fight back. Show them who\u2019s boss."', type: "cinema" },
    optionB: { label: '"Tell a teacher and stand with your friend."', type: "civic" },
    reflection: "We teach children what heroism looks like. Choose wisely.",
  },
];

const REFLECTIONS = [
  "You chose civic heroism every time. You are the change.",
  "Mostly civic — you understand real courage. Share this with someone who needs it.",
  "Half and half — the cinema in us is strong. But so is the citizen.",
  "Cinema heroism pulled you in. That's what it's designed to do. Take the pledge.",
  "Cinema all the way. That's okay — awareness is the first step.",
];

export default function MirrorTestPage() {
  const [current, setCurrent] = useState(0);
  const [choices, setChoices] = useState<("a" | "b")[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [voteCounts, setVoteCounts] = useState<Record<string, { a: number; b: number }>>({});
  const [showVotes, setShowVotes] = useState(false);

  const fetchVotes = useCallback(async () => {
    const res = await fetch("/api/stats");
    const data = await res.json();
    const counts: Record<string, { a: number; b: number }> = {};
    for (let i = 0; i < 5; i++) {
      counts[i] = {
        a: (data[`mirrorTest_q${i}_option_a`] as number) ?? 0,
        b: (data[`mirrorTest_q${i}_option_b`] as number) ?? 0,
      };
    }
    setVoteCounts(counts);
  }, []);

  useEffect(() => { fetchVotes(); }, [fetchVotes]);

  async function choose(option: "a" | "b") {
    // Record vote anonymously
    await fetch("/api/mirror-test/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionIndex: current, option }),
    });

    const newChoices = [...choices, option];
    setChoices(newChoices);
    setShowVotes(true);

    // Wait 2s then advance
    setTimeout(async () => {
      setShowVotes(false);
      await fetchVotes();
      if (current < SCENARIOS.length - 1) {
        setCurrent((c) => c + 1);
      } else {
        setShowResult(true);
      }
    }, 2200);
  }

  const civicCount = choices.filter((c) => c === "b").length;
  const reflectionIndex = Math.max(0, 4 - civicCount);
  const reflection = REFLECTIONS[reflectionIndex];
  const scenario = SCENARIOS[current];

  const aCount = voteCounts[current]?.a ?? 0;
  const bCount = voteCounts[current]?.b ?? 0;
  const totalVotes = aCount + bCount;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#3C3489] dark:text-indigo-400 mb-2">Mirror Test</p>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">
            Which hero are you?
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
            5 scenarios. No wrong answers. Just honest reflection.
          </p>
        </div>

        {!showResult ? (
          <>
            {/* Progress */}
            <div className="flex gap-1.5 mb-8">
              {SCENARIOS.map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 h-1.5 rounded-full transition-colors ${
                    i < choices.length
                      ? "bg-[#1D9E75]"
                      : i === current
                      ? "bg-[#3C3489]"
                      : "bg-gray-200 dark:bg-gray-700"
                  }`}
                />
              ))}
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-4">
                Scenario {current + 1} of {SCENARIOS.length}
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-8 leading-snug">
                {scenario.question}
              </h2>

              {showVotes ? (
                // Show vote percentages after answering
                <div className="space-y-4">
                  <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">{scenario.reflection}</p>
                  {[
                    { key: "a", label: scenario.optionA.label, count: aCount, type: "cinema" },
                    { key: "b", label: scenario.optionB.label, count: bCount, type: "civic" },
                  ].map(({ key, label, count, type }) => {
                    const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                    const chosen = choices[choices.length - 1] === key;
                    return (
                      <div key={key} className={`rounded-xl border-2 p-4 ${chosen ? "border-[#3C3489] dark:border-indigo-500" : "border-gray-200 dark:border-gray-700"}`}>
                        <div className="flex justify-between items-center mb-2 text-sm">
                          <span className={`font-semibold ${type === "civic" ? "text-[#1D9E75]" : "text-[#D85A30]"}`}>
                            {type === "civic" ? "Civic ✓" : "Cinema"}
                          </span>
                          <span className="font-black text-gray-900 dark:text-white">{pct}%</span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">{label}</p>
                        <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-700 ${type === "civic" ? "bg-[#1D9E75]" : "bg-[#D85A30]"}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  {[
                    { key: "a" as const, ...scenario.optionA },
                    { key: "b" as const, ...scenario.optionB },
                  ].map(({ key, label }) => (
                    <button
                      key={key}
                      onClick={() => choose(key)}
                      className="w-full text-left px-5 py-4 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-medium hover:border-[#3C3489] dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-all text-sm sm:text-base"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          // Result screen
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 text-center">
            <p className="text-6xl mb-4">{civicCount >= 4 ? "🦸" : civicCount >= 3 ? "✊" : civicCount >= 2 ? "🤔" : "🎬"}</p>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">
              {civicCount} / 5 civic choices
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">{reflection}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/pledge"
                className="px-6 py-3 rounded-xl bg-[#D85A30] text-white font-bold hover:bg-orange-600 transition-colors"
              >
                Take the Pledge →
              </Link>
              <button
                onClick={() => { setCurrent(0); setChoices([]); setShowResult(false); }}
                className="px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                Retake the test
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
