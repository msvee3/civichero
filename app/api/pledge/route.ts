import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getContainer, CONTAINERS } from "@/lib/cosmos";
import { incrementStat } from "@/lib/stats";
import type { PledgeDoc, UserDoc } from "@/types";
import { v4 as uuidv4 } from "uuid";

export const dynamic = "force-dynamic";

// GET — paginated recent public pledges (no auth required)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = 50;
    const offset = (page - 1) * limit;

    const container = getContainer(CONTAINERS.PLEDGES);
    const query = `
      SELECT TOP ${limit + offset} c.id, c.userName, c.city, c.country, c.createdAt, c.pledgeText
      FROM c
      WHERE c.isPublic = true
      ORDER BY c.createdAt DESC
    `;
    const { resources } = await container.items
      .query(query)
      .fetchAll();

    return NextResponse.json({ pledges: resources.slice(offset), page });
  } catch {
    return NextResponse.json({ error: "Failed to fetch pledges" }, { status: 500 });
  }
}

// POST — take the pledge (auth required)
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { city = "", country = "", isPublic = true } = body;

    const usersContainer = getContainer(CONTAINERS.USERS);
    const { resource: user } = await usersContainer
      .item(session.user.id, session.user.email!)
      .read<UserDoc>();

    if (user?.pledgeTaken) {
      return NextResponse.json({ error: "You have already taken the pledge" }, { status: 409 });
    }

    const now = new Date().toISOString();

    // Create pledge document
    const pledge: PledgeDoc = {
      id: uuidv4(),
      userId: session.user.id,
      userName: session.user.name ?? "Anonymous",
      city,
      country,
      pledgeText: "I pledge to teach by example. Real heroism is civic courage, not cinema fists.",
      isPublic,
      createdAt: now,
    };

    const pledgesContainer = getContainer(CONTAINERS.PLEDGES);
    await pledgesContainer.items.create(pledge);

    // Update user doc
    if (user) {
      await usersContainer.item(session.user.id, session.user.email!).replace({
        ...user,
        pledgeTaken: true,
        pledgeDate: now,
        city: city || user.city,
        country: country || user.country,
      });
    }

    // Increment global stats
    await incrementStat("totalPledges");

    return NextResponse.json({ success: true, pledge }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create pledge" }, { status: 500 });
  }
}
