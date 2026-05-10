import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getContainer, CONTAINERS } from "@/lib/cosmos";
import { incrementStat } from "@/lib/stats";
import type { DrawingDoc } from "@/types";
import { v4 as uuidv4 } from "uuid";

export const dynamic = "force-dynamic";

const MAX_IMAGE_BYTES = 1 * 1024 * 1024; // 1 MB

// GET — list approved drawings
export async function GET() {
  try {
    const container = getContainer(CONTAINERS.DRAWINGS);
    const { resources } = await container.items
      .query("SELECT * FROM c WHERE c.approved = true ORDER BY c.createdAt DESC")
      .fetchAll();

    return NextResponse.json({ drawings: resources });
  } catch {
    return NextResponse.json({ error: "Failed to fetch drawings" }, { status: 500 });
  }
}

// POST — upload a drawing (auth required)
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { childName, childAge, caption, imageUrl } = body as {
      childName: string;
      childAge: number;
      caption: string;
      imageUrl: string; // base64 data URL — TODO: migrate to Azure Blob Storage
    };

    if (!childName || !imageUrl || !caption) {
      return NextResponse.json({ error: "childName, imageUrl, and caption are required" }, { status: 400 });
    }

    if (childAge !== undefined && (childAge < 1 || childAge > 18)) {
      return NextResponse.json({ error: "childAge must be between 1 and 18" }, { status: 400 });
    }

    // Server-side size check on base64 payload
    const base64Data = imageUrl.replace(/^data:image\/\w+;base64,/, "");
    const sizeBytes = Math.ceil((base64Data.length * 3) / 4);
    if (sizeBytes > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Image must be under 1 MB" }, { status: 413 });
    }

    const drawing: DrawingDoc = {
      id: uuidv4(),
      userId: session.user.id,
      childName,
      childAge: childAge ?? 0,
      parentUserId: session.user.id,
      imageUrl, // base64 data URL
      caption,
      approved: false,
      createdAt: new Date().toISOString(),
    };

    const container = getContainer(CONTAINERS.DRAWINGS);
    await container.items.create(drawing);

    return NextResponse.json({ success: true, drawing }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to upload drawing" }, { status: 500 });
  }
}

// Called from admin approve handler
export async function onDrawingApproved() {
  await incrementStat("totalDrawings");
}
