"use client";

import { useEffect, useState, useCallback } from "react";
import AdminTable from "@/components/AdminTable";
import type { HeroDoc, SceneDoc, DrawingDoc } from "@/types";

type Tab = "heroes" | "scenes" | "drawings";

interface ApprovalItem {
  id: string;
  partitionKey: string;
  label: string;
  sub?: string;
  createdAt?: string;
}

function heroToItem(h: HeroDoc): ApprovalItem {
  return { id: h.id, partitionKey: h.category, label: h.heroName, sub: h.story?.slice(0, 80), createdAt: h.createdAt };
}

function sceneToItem(s: SceneDoc): ApprovalItem {
  return { id: s.id, partitionKey: s.movieTitle, label: s.movieTitle, sub: s.sceneDescription?.slice(0, 80), createdAt: s.createdAt };
}

function drawingToItem(d: DrawingDoc): ApprovalItem {
  return { id: d.id, partitionKey: d.userId, label: `${d.childName}, age ${d.childAge}`, sub: d.caption?.slice(0, 80), createdAt: d.createdAt };
}

export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("heroes");
  const [heroes, setHeroes] = useState<ApprovalItem[]>([]);
  const [scenes, setScenes] = useState<ApprovalItem[]>([]);
  const [drawings, setDrawings] = useState<ApprovalItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = useCallback(async () => {
    setLoading(true);
    const [hRes, sRes, dRes] = await Promise.all([
      fetch("/api/admin/pending?container=heroes"),
      fetch("/api/admin/pending?container=scenes"),
      fetch("/api/admin/pending?container=drawings"),
    ]);
    if (hRes.ok) { const d = await hRes.json(); setHeroes((d.items as HeroDoc[]).map(heroToItem)); }
    if (sRes.ok) { const d = await sRes.json(); setScenes((d.items as SceneDoc[]).map(sceneToItem)); }
    if (dRes.ok) { const d = await dRes.json(); setDrawings((d.items as DrawingDoc[]).map(drawingToItem)); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchPending(); }, [fetchPending]);

  function removeItem(id: string) {
    setHeroes((prev) => prev.filter((h) => h.id !== id));
    setScenes((prev) => prev.filter((s) => s.id !== id));
    setDrawings((prev) => prev.filter((d) => d.id !== id));
  }

  const TABS: { value: Tab; label: string; count: number }[] = [
    { value: "heroes", label: "Heroes", count: heroes.length },
    { value: "scenes", label: "Scenes", count: scenes.length },
    { value: "drawings", label: "Drawings", count: drawings.length },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <section className="bg-gradient-to-r from-gray-900 to-gray-800 text-white py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Admin</p>
          <h1 className="text-3xl font-black mb-1">Content Review</h1>
          <p className="text-gray-400 text-sm">Approve or reject submitted content before it goes public.</p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex gap-1 bg-gray-200 dark:bg-gray-800 rounded-xl p-1">
            {TABS.map((t) => (
              <button
                key={t.value}
                onClick={() => setTab(t.value)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                  tab === t.value
                    ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {t.label}
                {t.count > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#D85A30] text-white text-xs">{t.count}</span>
                )}
              </button>
            ))}
          </div>
          <button
            onClick={fetchPending}
            disabled={loading}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 transition-colors"
          >
            {loading ? "Loading…" : "↻ Refresh"}
          </button>
        </div>

        {tab === "heroes" && <AdminTable items={heroes} type="hero" onUpdate={(id) => removeItem(id)} />}
        {tab === "scenes" && <AdminTable items={scenes} type="scene" onUpdate={(id) => removeItem(id)} />}
        {tab === "drawings" && <AdminTable items={drawings} type="drawing" onUpdate={(id) => removeItem(id)} />}
      </div>
    </div>
  );
}
