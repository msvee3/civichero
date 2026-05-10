import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getContainer, CONTAINERS } from "@/lib/cosmos";
import type { SceneDoc, SceneVoteKey } from "@/types";

export const dynamic = "force-dynamic";

const VALID_VOTES: SceneVoteKey[] = ["harmful", "nuanced", "overstated"];

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const { type, movieTitle } = body as { type: SceneVoteKey; movieTitle: string };

  if (!VALID_VOTES.includes(type)) {
    return NextResponse.json({ error: "Invalid vote type" }, { status: 400 });
  }

  if (!movieTitle) {
    return NextResponse.json({ error: "movieTitle is required as partition key" }, { status: 400 });
  }

  const container = getContainer(CONTAINERS.SCENES);

  try {
    const { resource, etag } = await container.item(id, movieTitle).read<SceneDoc>();

    if (!resource) {
      return NextResponse.json({ error: "Scene not found" }, { status: 404 });
    }

    const updated: SceneDoc = {
      ...resource,
      votes: {
        ...resource.votes,
        [type]: (resource.votes[type] ?? 0) + 1,
      },
    };

    await container.item(id, movieTitle).replace(updated, {
      accessCondition: { type: "IfMatch", condition: etag },
    });

    return NextResponse.json({ votes: updated.votes });
  } catch {
    return NextResponse.json({ error: "Failed to record vote" }, { status: 500 });
  }
}
