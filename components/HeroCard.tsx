"use client";

import { useSession, signIn } from "next-auth/react";
import type { HeroDoc } from "@/types";

const CATEGORY_COLORS: Record<string, string> = {
  "civic-duty": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  honesty: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  kindness: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
  courage: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  environment: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

interface HeroCardProps {
  hero: HeroDoc;
  onUpvote?: (heroId: string, newCount: number, hasUpvoted: boolean) => void;
}

export default function HeroCard({ hero, onUpvote }: HeroCardProps) {
  const { data: session } = useSession();

  const hasUpvoted = session?.user?.id
    ? hero.upvotedBy.includes(session.user.id)
    : false;

  async function handleUpvote() {
    if (!session) {
      signIn("google");
      return;
    }
    const res = await fetch(`/api/heroes/${hero.id}/upvote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: hero.category }),
    });
    if (res.ok) {
      const data = await res.json();
      onUpvote?.(hero.id, data.upvotes, data.hasUpvoted);
    }
  }

  const badgeClass =
    CATEGORY_COLORS[hero.category] ??
    "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";

  return (
    <div className="flex flex-col bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
      {/* Category badge */}
      <span
        className={`self-start px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeClass} mb-3`}
      >
        {hero.category}
      </span>

      {/* Hero name */}
      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">
        {hero.heroName}
      </h3>

      {/* Location */}
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
        📍 {hero.city}{hero.country ? `, ${hero.country}` : ""}
      </p>

      {/* Story excerpt */}
      <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-3 flex-1">
        {hero.story}
      </p>

      {/* Upvote */}
      <button
        onClick={handleUpvote}
        className={`mt-4 flex items-center gap-2 self-start px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
          hasUpvoted
            ? "bg-[#1D9E75] text-white hover:bg-teal-600"
            : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
        }`}
      >
        <span>{hasUpvoted ? "▲" : "△"}</span>
        <span>{hero.upvotes}</span>
        <span>{hasUpvoted ? "Upvoted" : "Upvote"}</span>
      </button>
    </div>
  );
}
