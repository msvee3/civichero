import { NextResponse } from "next/server";
import { getContainer, CONTAINERS } from "@/lib/cosmos";
import type { StatsDoc } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const container = getContainer(CONTAINERS.STATS);
    const { resource } = await container.item("global", "global").read<StatsDoc>();

    if (!resource) {
      // Return zeros if stats doc hasn't been created yet
      return NextResponse.json({
        totalPledges: 0,
        totalHeroes: 0,
        totalStories: 0,
        totalDrawings: 0,
        totalSchools: 0,
        countriesReached: 0,
      });
    }

    return NextResponse.json(resource);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
