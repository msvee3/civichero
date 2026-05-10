import { NextRequest, NextResponse } from "next/server";
import { updateStats } from "@/lib/stats";

export const dynamic = "force-dynamic";

// POST — anonymous mirror test vote (no auth required)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { questionIndex, option } = body as {
      questionIndex: number;
      option: "a" | "b";
    };

    if (questionIndex < 0 || questionIndex > 4) {
      return NextResponse.json({ error: "Invalid questionIndex (0–4)" }, { status: 400 });
    }

    if (option !== "a" && option !== "b") {
      return NextResponse.json({ error: "option must be 'a' or 'b'" }, { status: 400 });
    }

    const statKey = `mirrorTest_q${questionIndex}_option_${option}`;
    await updateStats({ [statKey]: 1 });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to record vote" }, { status: 500 });
  }
}
