import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { updateStats } from "@/lib/stats";
import { getContainer, CONTAINERS } from "@/lib/cosmos";
import type { StatsDoc } from "@/types";
import { v4 as uuidv4 } from "uuid";

export const dynamic = "force-dynamic";

type VoteOption = "yes" | "no" | "depends";

// POST — vote or comment on a debate topic
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { topicId, voteOption, comment } = body as {
    topicId: string;
    voteOption?: VoteOption;
    comment?: string;
  };

  if (!topicId) {
    return NextResponse.json({ error: "topicId is required" }, { status: 400 });
  }

  // Vote (anonymous allowed)
  if (voteOption) {
    const validVotes: VoteOption[] = ["yes", "no", "depends"];
    if (!validVotes.includes(voteOption)) {
      return NextResponse.json({ error: "Invalid voteOption" }, { status: 400 });
    }
    const statKey = `debate_${topicId}_${voteOption}`;
    await updateStats({ [statKey]: 1 });
    return NextResponse.json({ success: true });
  }

  // Comment (auth required)
  if (comment !== undefined) {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    if (comment.length > 200) {
      return NextResponse.json({ error: "Comment must be 200 characters or fewer" }, { status: 400 });
    }

    const newComment = {
      id: uuidv4(),
      topicId,
      userId: session.user.id,
      userName: session.user.name ?? "Anonymous",
      text: comment.trim(),
      createdAt: new Date().toISOString(),
    };

    // Store comments inline on the stats doc under debate_{topicId}_comments
    const container = getContainer(CONTAINERS.STATS);
    const { resource, etag } = await container.item("global", "global").read<StatsDoc>();
    if (!resource) {
      return NextResponse.json({ error: "Stats not initialised" }, { status: 500 });
    }

    const commentsKey = `debate_${topicId}_comments`;
    const existing = Array.isArray(resource[commentsKey]) ? (resource[commentsKey] as unknown[]) : [];
    const updated = { ...resource, [commentsKey]: [...existing, newComment] };

    await container.item("global", "global").replace(updated, {
      accessCondition: { type: "IfMatch", condition: etag },
    });

    return NextResponse.json({ success: true, comment: newComment });
  }

  return NextResponse.json({ error: "Provide voteOption or comment" }, { status: 400 });
}
