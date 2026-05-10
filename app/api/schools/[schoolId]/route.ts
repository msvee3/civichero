import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getContainer, CONTAINERS } from "@/lib/cosmos";
import { incrementStat } from "@/lib/stats";
import type { SchoolDoc } from "@/types";
import { v4 as uuidv4 } from "uuid";

export const dynamic = "force-dynamic";

// GET — fetch a school by ID
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ schoolId: string }> }
) {
  const { schoolId } = await params;
  try {
    const container = getContainer(CONTAINERS.SCHOOLS);
    const { resource } = await container.item(schoolId, schoolId).read<SchoolDoc>();
    if (!resource) {
      return NextResponse.json({ error: "School not found" }, { status: 404 });
    }
    return NextResponse.json({ school: resource });
  } catch {
    return NextResponse.json({ error: "Failed to fetch school" }, { status: 500 });
  }
}

// POST — create a school group
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { schoolName, city, teacherName, studentCount } = body as {
      schoolName: string;
      city: string;
      teacherName: string;
      studentCount: number;
    };

    if (!schoolName || !teacherName) {
      return NextResponse.json({ error: "schoolName and teacherName are required" }, { status: 400 });
    }

    const schoolId = uuidv4();
    const school: SchoolDoc = {
      id: schoolId,
      schoolName,
      city: city ?? "",
      teacherName,
      studentCount: studentCount ?? 0,
      createdBy: session.user.id,
      createdAt: new Date().toISOString(),
    };

    const container = getContainer(CONTAINERS.SCHOOLS);
    await container.items.create(school);
    await incrementStat("totalSchools");

    return NextResponse.json({ success: true, schoolId, school }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create school group" }, { status: 500 });
  }
}
