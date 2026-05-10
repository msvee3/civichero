"use client";

import { useState } from "react";

type ContentType = "hero" | "scene" | "drawing";

interface ApprovalItem {
  id: string;
  partitionKey: string;
  label: string;
  sub?: string;
  createdAt?: string;
}

interface AdminTableProps {
  items: ApprovalItem[];
  type: ContentType;
  onUpdate?: (id: string, approved: boolean) => void;
}

export default function AdminTable({ items, type, onUpdate }: AdminTableProps) {
  const [pending, setPending] = useState<Record<string, boolean>>({});

  async function handleAction(item: ApprovalItem, approved: boolean) {
    setPending((p) => ({ ...p, [item.id]: true }));
    try {
      const res = await fetch("/api/admin/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          container: type === "hero" ? "heroes" : type === "scene" ? "scenes" : "drawings",
          id: item.id,
          partitionKey: item.partitionKey,
          approved,
        }),
      });
      if (res.ok) {
        onUpdate?.(item.id, approved);
      } else {
        const err = await res.json();
        alert(err.error ?? "Action failed");
      }
    } finally {
      setPending((p) => ({ ...p, [item.id]: false }));
    }
  }

  if (items.length === 0) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400 py-6 text-center">
        No pending items.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">Item</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300 hidden sm:table-cell">Details</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300 hidden md:table-cell">Submitted</th>
            <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {items.map((item) => (
            <tr
              key={item.id}
              className="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100 max-w-xs truncate">
                {item.label}
              </td>
              <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden sm:table-cell max-w-xs truncate">
                {item.sub ?? "—"}
              </td>
              <td className="px-4 py-3 text-gray-400 dark:text-gray-500 hidden md:table-cell whitespace-nowrap">
                {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "—"}
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleAction(item, true)}
                    disabled={pending[item.id]}
                    className="px-3 py-1.5 rounded-lg bg-[#1D9E75] text-white text-xs font-semibold hover:bg-teal-600 disabled:opacity-50 transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleAction(item, false)}
                    disabled={pending[item.id]}
                    className="px-3 py-1.5 rounded-lg bg-[#D85A30] text-white text-xs font-semibold hover:bg-red-600 disabled:opacity-50 transition-colors"
                  >
                    Reject
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
