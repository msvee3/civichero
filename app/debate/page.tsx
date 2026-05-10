"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession, signIn } from "next-auth/react";

interface DebateTopic {
  id: string;
  question: string;
  description: string;
}

const TOPICS: DebateTopic[] = [
  {
    id: "cinema-heroism",
    question: "Does cinema teach children the wrong definition of heroism?",
    description: "Films glorify physical violence, lone-wolf retaliation, and vigilantism. Are we teaching the right values?",
  },
  {
    id: "civic-duty",
    question: "Is it a citizen's duty to report civic violations — even when it's inconvenient?",
    description: "From traffic violations to bribery — most people look away. Should looking away be considered a moral failure?",
  },
  {
    id: "school-curriculum",
    question: "Should civic heroism be a mandatory subject in school?",
    description: "We teach math and science. Should we teach children how to be good citizens with the same rigour?",
  },
  {
    id: "bystander-effect",
    question: "Is the bystander effect India's biggest social problem?",
    description: "Crowds watch but do nothing. Is this cultural conditioning — or human nature?",
  },
  {
    id: "social-media",
    question: "Does social media activism replace real civic action?",
    description: "Sharing posts feels like doing something. But does it replace actually showing up?",
  },
];

type VoteOption = "yes" | "no" | "depends";

interface TopicStats {
  yes: number;
  no: number;
  depends: number;
  comments: { userId: string; text: string; createdAt: string }[];
}

export default function DebatePage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<Record<string, TopicStats>>({});
  const [voted, setVoted] = useState<Record<string, VoteOption>>({});
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState<string | null>(TOPICS[0].id);

  const fetchStats = useCallback(async () => {
    const res = await fetch("/api/stats");
    const data = await res.json();
    const result: Record<string, TopicStats> = {};
    for (const topic of TOPICS) {
      result[topic.id] = {
        yes: (data[`debate_${topic.id}_yes`] as number) ?? 0,
        no: (data[`debate_${topic.id}_no`] as number) ?? 0,
        depends: (data[`debate_${topic.id}_depends`] as number) ?? 0,
        comments: (data[`debate_${topic.id}_comments`] as TopicStats["comments"]) ?? [],
      };
    }
    setStats(result);
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  async function handleVote(topicId: string, option: VoteOption) {
    if (voted[topicId]) return;
    setVoted((v) => ({ ...v, [topicId]: option }));
    await fetch("/api/debate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topicId, voteOption: option }),
    });
    await fetchStats();
  }

  async function handleComment(topicId: string) {
    if (!session) { signIn("google"); return; }
    const text = commentText[topicId]?.trim();
    if (!text || text.length > 200) return;
    setSubmitting((s) => ({ ...s, [topicId]: true }));
    await fetch("/api/debate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topicId, comment: text }),
    });
    setCommentText((c) => ({ ...c, [topicId]: "" }));
    await fetchStats();
    setSubmitting((s) => ({ ...s, [topicId]: false }));
  }

  function pct(topicId: string, option: VoteOption) {
    const s = stats[topicId];
    if (!s) return 0;
    const total = s.yes + s.no + s.depends;
    if (total === 0) return 0;
    return Math.round((s[option] / total) * 100);
  }

  const VOTE_OPTIONS: { value: VoteOption; label: string; color: string; barColor: string }[] = [
    { value: "yes", label: "Yes", color: "bg-[#1D9E75] text-white", barColor: "bg-[#1D9E75]" },
    { value: "no", label: "No", color: "bg-[#D85A30] text-white", barColor: "bg-[#D85A30]" },
    { value: "depends", label: "It depends", color: "bg-[#3C3489] text-white", barColor: "bg-[#3C3489]" },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <section className="bg-gradient-to-r from-gray-900 to-[#3C3489] text-white py-16 px-4 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-300 mb-2">The Debate Room</p>
        <h1 className="text-4xl sm:text-5xl font-black mb-3">Let&apos;s Talk</h1>
        <p className="text-white/70 max-w-xl mx-auto">
          Hard questions. Real conversations. Where does civic heroism begin?
        </p>
      </section>

      {/* Topics */}
      <section className="max-w-3xl mx-auto px-4 py-10 space-y-4">
        {TOPICS.map((topic) => {
          const isOpen = expanded === topic.id;
          const topicStats = stats[topic.id];
          const totalVotes = topicStats ? topicStats.yes + topicStats.no + topicStats.depends : 0;
          const myVote = voted[topic.id];

          return (
            <div
              key={topic.id}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm"
            >
              {/* Topic header */}
              <button
                onClick={() => setExpanded(isOpen ? null : topic.id)}
                className="w-full text-left px-6 py-5 flex items-start gap-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <span className="flex-1 font-bold text-gray-900 dark:text-white text-base leading-snug">
                  {topic.question}
                </span>
                <span className="shrink-0 text-gray-400 dark:text-gray-500 text-xl">{isOpen ? "−" : "+"}</span>
              </button>

              {isOpen && (
                <div className="px-6 pb-6 border-t border-gray-100 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-4 mb-6">{topic.description}</p>

                  {/* Vote buttons */}
                  <div className="flex flex-wrap gap-3 mb-4">
                    {VOTE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => handleVote(topic.id, opt.value)}
                        disabled={!!myVote}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                          myVote === opt.value
                            ? opt.color
                            : myVote
                            ? "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Vote bars */}
                  {(myVote || totalVotes > 0) && (
                    <div className="space-y-2 mb-6">
                      {VOTE_OPTIONS.map((opt) => (
                        <div key={opt.value} className="flex items-center gap-3">
                          <span className="w-16 text-xs font-semibold text-gray-500 dark:text-gray-400">{opt.label}</span>
                          <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${opt.barColor} rounded-full transition-all duration-700`}
                              style={{ width: `${pct(topic.id, opt.value)}%` }}
                            />
                          </div>
                          <span className="w-10 text-xs font-black text-gray-700 dark:text-gray-300 text-right">
                            {pct(topic.id, opt.value)}%
                          </span>
                        </div>
                      ))}
                      <p className="text-xs text-gray-400 dark:text-gray-600 mt-1">{totalVotes} votes</p>
                    </div>
                  )}

                  {/* Comments */}
                  <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
                    {topicStats?.comments?.map((c, i) => (
                      <div key={i} className="bg-gray-50 dark:bg-gray-900 rounded-xl px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                        {c.text}
                      </div>
                    ))}
                  </div>

                  {/* Comment input */}
                  <div className="flex gap-2">
                    <input
                      placeholder={session ? "Add a comment (max 200 chars)…" : "Sign in to comment"}
                      value={commentText[topic.id] ?? ""}
                      onChange={(e) => setCommentText((c) => ({ ...c, [topic.id]: e.target.value.slice(0, 200) }))}
                      disabled={!session}
                      onKeyDown={(e) => { if (e.key === "Enter") handleComment(topic.id); }}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#3C3489] disabled:opacity-50"
                    />
                    {!session ? (
                      <button onClick={() => signIn("google")}
                        className="px-4 py-2.5 rounded-xl bg-[#3C3489] text-white text-sm font-bold hover:bg-indigo-700 transition-colors whitespace-nowrap">
                        Sign in
                      </button>
                    ) : (
                      <button
                        onClick={() => handleComment(topic.id)}
                        disabled={submitting[topic.id] || !commentText[topic.id]?.trim()}
                        className="px-4 py-2.5 rounded-xl bg-[#3C3489] text-white text-sm font-bold hover:bg-indigo-700 disabled:opacity-50 transition-colors whitespace-nowrap"
                      >
                        {submitting[topic.id] ? "…" : "Post"}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
