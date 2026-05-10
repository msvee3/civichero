import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getContainer, CONTAINERS } from "@/lib/cosmos";
import type { UserDoc } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const container = getContainer(CONTAINERS.USERS);
    const { resource } = await container
      .item(session.user.id, session.user.email!)
      .read<UserDoc>();

    if (!resource) {
      return NextResponse.json({ pledgeTaken: false, pledgeDate: null });
    }

    return NextResponse.json({
      pledgeTaken: resource.pledgeTaken,
      pledgeDate: resource.pledgeDate,
      city: resource.city,
      country: resource.country,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}
