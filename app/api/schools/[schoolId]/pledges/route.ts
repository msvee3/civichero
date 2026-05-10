import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getContainer, CONTAINERS } from "@/lib/cosmos";
import type { PledgeDoc } from "@/types";
import { v4 as uuidv4 } from "uuid";
import { incrementStat } from "@/lib/stats";

export const dynamic = "force-dynamic";

// GET — list signatories for a school pledge group
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ schoolId: string }> }
) {
  const { schoolId } = await params;
  try {
    const container = getContainer(CONTAINERS.PLEDGES);
    const { resources } = await container.items
      .query(
        {
          query: "SELECT * FROM c WHERE c.schoolId = @schoolId ORDER BY c.createdAt ASC",
          parameters: [{ name: "@schoolId", value: schoolId }],
        }
      )
      .fetchAll();
    return NextResponse.json({ pledges: resources });
  } catch {
    return NextResponse.json({ error: "Failed to fetch pledges" }, { status: 500 });
  }
}

// POST — sign a school group pledge
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ schoolId: string }> }
) {
  const { schoolId } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    // Check they haven't already signed this school pledge
    const container = getContainer(CONTAINERS.PLEDGES);
    const { resources: existing } = await container.items
      .query(
        {
          query: "SELECT c.id FROM c WHERE c.userId = @userId AND c.schoolId = @schoolId",
          parameters: [
            { name: "@userId", value: session.user.id },
            { name: "@schoolId", value: schoolId },
          ],
        }
      )
      .fetchAll();

    if (existing.length > 0) {
      return NextResponse.json({ error: "You have already signed this pledge" }, { status: 409 });
    }

    const pledge: PledgeDoc = {
      id: uuidv4(),
      userId: session.user.id,
      userName: session.user.name ?? "Anonymous",
      city: "",
      country: "",
      pledgeText: "I pledge to teach by example. Real heroism is civic courage, not cinema fists.",
      isPublic: true,
      schoolId,
      createdAt: new Date().toISOString(),
    };

    await container.items.create(pledge);
    await incrementStat("totalPledges");

    return NextResponse.json({ success: true, pledge }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to sign pledge" }, { status: 500 });
  }
}
