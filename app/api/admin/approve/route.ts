import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getContainer } from "@/lib/cosmos";
import { incrementStat } from "@/lib/stats";

export const dynamic = "force-dynamic";

type ContentType = "heroes" | "scenes" | "drawings";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;

export async function POST(req: NextRequest) {
  const session = await auth();

  // Admin guard
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (!ADMIN_EMAIL || session.user.email !== ADMIN_EMAIL) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { container: containerName, id, partitionKey, approved } = body as {
      container: ContentType;
      id: string;
      partitionKey: string;
      approved: boolean;
    };

    if (!containerName || !id || partitionKey === undefined || approved === undefined) {
      return NextResponse.json({ error: "container, id, partitionKey, and approved are required" }, { status: 400 });
    }

    const validContainers: ContentType[] = ["heroes", "scenes", "drawings"];
    if (!validContainers.includes(containerName)) {
      return NextResponse.json({ error: "Invalid container" }, { status: 400 });
    }

    const container = getContainer(containerName);
    const { resource, etag } = await container.item(id, partitionKey).read();

    if (!resource) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const wasApproved = resource.approved;
    const updated = { ...resource, approved };
    await container.item(id, partitionKey).replace(updated, {
      accessCondition: { type: "IfMatch", condition: etag },
    });

    // Increment relevant stat counter on first approval
    if (approved && !wasApproved) {
      if (containerName === "heroes") await incrementStat("totalHeroes");
      if (containerName === "scenes") await incrementStat("totalStories");
      if (containerName === "drawings") await incrementStat("totalDrawings");
    }

    return NextResponse.json({ success: true, approved });
  } catch {
    return NextResponse.json({ error: "Failed to update item" }, { status: 500 });
  }
}
