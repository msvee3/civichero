/**
 * Atomically increments one or more fields on the global stats document.
 * Uses ETag-based optimistic concurrency to prevent lost updates under
 * concurrent requests. Retries once on a 412 (precondition failed).
 */

import { getContainer, CONTAINERS } from "@/lib/cosmos";
import type { StatsDoc } from "@/types";

const GLOBAL_ID = "global";
const PARTITION_KEY = "global";
const MAX_RETRIES = 3;

export async function incrementStat(
  field: keyof StatsDoc | string,
  amount = 1
): Promise<void> {
  await updateStats({ [field]: amount });
}

export async function updateStats(
  increments: Record<string, number>
): Promise<void> {
  const container = getContainer(CONTAINERS.STATS);
  let retries = 0;

  while (retries < MAX_RETRIES) {
    // Read current doc with ETag
    const { resource, etag } = await container.item(GLOBAL_ID, PARTITION_KEY).read<StatsDoc>();

    if (!resource) {
      // Create the stats doc if it doesn't exist yet
      await container.items.upsert<StatsDoc>({
        id: GLOBAL_ID,
        type: "global",
        totalPledges: 0,
        totalHeroes: 0,
        totalStories: 0,
        totalDrawings: 0,
        totalSchools: 0,
        countriesReached: 0,
        lastUpdated: new Date().toISOString(),
      });
      retries++;
      continue;
    }

    // Apply increments
    const updated: StatsDoc = { ...resource, lastUpdated: new Date().toISOString() };
    for (const [key, delta] of Object.entries(increments)) {
      const current = typeof updated[key] === "number" ? (updated[key] as number) : 0;
      (updated as Record<string, unknown>)[key] = current + delta;
    }

    try {
      await container.item(GLOBAL_ID, PARTITION_KEY).replace(updated, {
        accessCondition: { type: "IfMatch", condition: etag },
      });
      return; // success
    } catch (err: unknown) {
      const status = (err as { code?: number }).code;
      if (status === 412) {
        retries++;
        continue; // retry on conflict
      }
      throw err;
    }
  }

  throw new Error("Failed to update stats after retries (optimistic concurrency)");
}
