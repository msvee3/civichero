"use client";

import { useSession, signIn } from "next-auth/react";
import type { SceneDoc, SceneVoteKey } from "@/types";

interface SceneCardProps {
  scene: SceneDoc;
  onVote?: (sceneId: string, votes: SceneDoc["votes"]) => void;
}

export default function SceneCard({ scene, onVote }: SceneCardProps) {
  const { data: session } = useSession();

  const total = scene.votes.harmful + scene.votes.nuanced + scene.votes.overstated;

  function pct(n: number) {
    return total > 0 ? Math.round((n / total) * 100) : 0;
  }

  async function handleVote(type: SceneVoteKey) {
    if (!session) {
      signIn("google");
      return;
    }
    const res = await fetch(`/api/scenes/${scene.id}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, movieTitle: scene.movieTitle }),
    });
    if (res.ok) {
      const data = await res.json();
      onVote?.(scene.id, data.votes);
    }
  }

  const voteButtons: { key: SceneVoteKey; label: string; color: string; barColor: string }[] = [
    {
      key: "harmful",
      label: "Harmful",
      color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900",
      barColor: "bg-red-500",
    },
    {
      key: "nuanced",
      label: "Nuanced",
      color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300 hover:bg-yellow-200 dark:hover:bg-yellow-900",
      barColor: "bg-yellow-500",
    },
    {
      key: "overstated",
      label: "Overstated",
      color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-900",
      barColor: "bg-blue-500",
    },
  ];

  return (
    <div className="flex flex-col bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
      {/* Movie title */}
      <h3 className="text-base font-bold text-[#3C3489] dark:text-indigo-400 mb-2">
        🎬 {scene.movieTitle}
      </h3>

      {/* Scene description */}
      <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 line-clamp-3">
        {scene.sceneDescription}
      </p>

      {/* Impact note */}
      <div className="bg-orange-50 dark:bg-orange-900/20 border-l-4 border-[#D85A30] rounded px-3 py-2 mb-3">
        <p className="text-xs font-semibold text-[#D85A30] mb-0.5">Child impact</p>
        <p className="text-sm text-gray-700 dark:text-gray-300">{scene.childImpactNote}</p>
      </div>

      {/* Alternate ending */}
      <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-[#1D9E75] rounded px-3 py-2 mb-4">
        <p className="text-xs font-semibold text-[#1D9E75] mb-0.5">Alternate ending</p>
        <p className="text-sm text-gray-700 dark:text-gray-300">{scene.alternateEnding}</p>
      </div>

      {/* Vote buttons */}
      <div className="flex gap-2 mb-3">
        {voteButtons.map(({ key, label, color }) => (
          <button
            key={key}
            onClick={() => handleVote(key)}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${color}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Vote bars */}
      <div className="space-y-1.5">
        {voteButtons.map(({ key, label, barColor }) => (
          <div key={key} className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <span className="w-16 shrink-0">{label}</span>
            <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className={`h-full ${barColor} rounded-full transition-all duration-500`}
                style={{ width: `${pct(scene.votes[key])}%` }}
              />
            </div>
            <span className="w-8 text-right">{pct(scene.votes[key])}%</span>
          </div>
        ))}
        {total > 0 && (
          <p className="text-xs text-gray-400 dark:text-gray-500 text-right">{total} votes</p>
        )}
      </div>
    </div>
  );
}
