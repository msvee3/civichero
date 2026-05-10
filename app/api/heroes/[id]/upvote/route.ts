import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getContainer, CONTAINERS } from "@/lib/cosmos";
import type { HeroDoc } from "@/types";

export const dynamic = "force-dynamic";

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
  const { category } = body as { category: string };

  if (!category) {
    return NextResponse.json({ error: "category is required as partition key" }, { status: 400 });
  }

  const container = getContainer(CONTAINERS.HEROES);

  try {
    const { resource, etag } = await container.item(id, category).read<HeroDoc>();

    if (!resource) {
      return NextResponse.json({ error: "Hero not found" }, { status: 404 });
    }

    const userId = session.user.id;
    const alreadyUpvoted = resource.upvotedBy.includes(userId);

    const upvotedBy = alreadyUpvoted
      ? resource.upvotedBy.filter((uid) => uid !== userId)
      : [...resource.upvotedBy, userId];

    const upvotes = upvotedBy.length;

    const updated: HeroDoc = { ...resource, upvotes, upvotedBy };

    await container.item(id, category).replace(updated, {
      accessCondition: { type: "IfMatch", condition: etag },
    });

    return NextResponse.json({ upvotes, hasUpvoted: !alreadyUpvoted });
  } catch {
    return NextResponse.json({ error: "Failed to update upvote" }, { status: 500 });
  }
}
