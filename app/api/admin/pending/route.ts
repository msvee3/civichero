import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getContainer, CONTAINERS } from "@/lib/cosmos";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const container = searchParams.get("container") ?? "heroes";

  const validContainers: Record<string, string> = {
    heroes: CONTAINERS.HEROES,
    scenes: CONTAINERS.SCENES,
    drawings: CONTAINERS.DRAWINGS,
  };

  if (!validContainers[container]) {
    return NextResponse.json({ error: "Invalid container" }, { status: 400 });
  }

  try {
    const c = getContainer(validContainers[container]);
    const { resources } = await c.items
      .query({
        query: "SELECT * FROM c WHERE c.approved = false ORDER BY c.createdAt DESC",
      })
      .fetchAll();

    return NextResponse.json({ items: resources });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch pending items" }, { status: 500 });
  }
}
