import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getContainer, CONTAINERS } from "@/lib/cosmos";
import { incrementStat } from "@/lib/stats";
import type { HeroDoc, HeroCategory } from "@/types";
import { v4 as uuidv4 } from "uuid";

export const dynamic = "force-dynamic";

// GET — list approved heroes, optionally filtered by category
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const category = searchParams.get("category");

    const container = getContainer(CONTAINERS.HEROES);

    let queryText: string;
    const params: { name: string; value: string }[] = [];

    if (category && category !== "all") {
      queryText = "SELECT * FROM c WHERE c.approved = true AND c.category = @category ORDER BY c.upvotes DESC";
      params.push({ name: "@category", value: category });
    } else {
      queryText = "SELECT * FROM c WHERE c.approved = true ORDER BY c.upvotes DESC";
    }

    const { resources } = await container.items
      .query({ query: queryText, parameters: params })
      .fetchAll();

    return NextResponse.json({ heroes: resources });
  } catch {
    return NextResponse.json({ error: "Failed to fetch heroes" }, { status: 500 });
  }
}

// POST — nominate a hero (auth required)
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { heroName, city, country, story, category } = body as {
      heroName: string;
      city: string;
      country: string;
      story: string;
      category: HeroCategory;
    };

    if (!heroName || !story || !category) {
      return NextResponse.json({ error: "heroName, story, and category are required" }, { status: 400 });
    }

    const validCategories: HeroCategory[] = ["civic-duty", "honesty", "kindness", "courage", "environment"];
    if (!validCategories.includes(category)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    const hero: HeroDoc = {
      id: uuidv4(),
      nominatedBy: session.user.id,
      heroName,
      city: city ?? "",
      country: country ?? "",
      story,
      category,
      upvotes: 0,
      upvotedBy: [],
      approved: false,
      createdAt: new Date().toISOString(),
    };

    const container = getContainer(CONTAINERS.HEROES);
    await container.items.create(hero);

    return NextResponse.json({ success: true, hero }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to nominate hero" }, { status: 500 });
  }
}

// Called from stats helper when a hero is approved — exposed as utility
export async function onHeroApproved() {
  await incrementStat("totalHeroes");
}
