import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getContainer, CONTAINERS } from "@/lib/cosmos";
import { incrementStat } from "@/lib/stats";
import type { SceneDoc } from "@/types";
import { v4 as uuidv4 } from "uuid";

export const dynamic = "force-dynamic";

// GET — list approved scenes, with optional sort
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const sort = searchParams.get("sort") ?? "harmful"; // harmful | nuanced | overstated | recent

    const container = getContainer(CONTAINERS.SCENES);

    let queryText: string;
    if (sort === "recent") {
      queryText = "SELECT * FROM c WHERE c.approved = true ORDER BY c.createdAt DESC";
    } else if (sort === "discussed") {
      // Most total votes
      queryText = "SELECT * FROM c WHERE c.approved = true ORDER BY (c.votes.harmful + c.votes.nuanced + c.votes.overstated) DESC";
    } else {
      queryText = `SELECT * FROM c WHERE c.approved = true ORDER BY c.votes.${sort} DESC`;
    }

    const { resources } = await container.items
      .query(queryText)
      .fetchAll();

    return NextResponse.json({ scenes: resources });
  } catch {
    return NextResponse.json({ error: "Failed to fetch scenes" }, { status: 500 });
  }
}

// POST — submit a scene (auth required)
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { movieTitle, sceneDescription, childImpactNote, alternateEnding } = body as {
      movieTitle: string;
      sceneDescription: string;
      childImpactNote: string;
      alternateEnding: string;
    };

    if (!movieTitle || !sceneDescription || !childImpactNote || !alternateEnding) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const scene: SceneDoc = {
      id: uuidv4(),
      movieTitle,
      sceneDescription,
      submittedBy: session.user.id,
      childImpactNote,
      alternateEnding,
      votes: { harmful: 0, nuanced: 0, overstated: 0 },
      comments: [],
      approved: false,
      createdAt: new Date().toISOString(),
    };

    const container = getContainer(CONTAINERS.SCENES);
    await container.items.create(scene);

    return NextResponse.json({ success: true, scene }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit scene" }, { status: 500 });
  }
}

// Called from admin approve handler
export async function onSceneApproved() {
  await incrementStat("totalStories");
}
