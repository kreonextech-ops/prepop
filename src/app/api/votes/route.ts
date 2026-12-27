import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { FLAVOURS } from "@/data/flavours";

const DATA_DIR = path.join(process.cwd(), "data");
const VOTES_FILE = path.join(DATA_DIR, "votes.json");

const DEFAULT_VOTES: Record<string, number> = {
  "peri-peri": 84,
  "cheddar-cheese": 76,
  "pink-salt": 42,
  "cream-and-onion": 68,
  "raw-makhana": 39,
};

async function readVotes(): Promise<Record<string, number>> {
  try {
    const raw = await fs.readFile(VOTES_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_VOTES, ...(typeof parsed === "object" && parsed ? parsed : {}) };
  } catch {
    return { ...DEFAULT_VOTES };
  }
}

export async function GET() {
  const votes = await readVotes();
  return NextResponse.json({ votes });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const slug = typeof body?.slug === "string" ? body.slug.trim() : "";

    if (!FLAVOURS.some((f) => f.slug === slug)) {
      return NextResponse.json({ ok: false, error: "Invalid flavour." }, { status: 400 });
    }

    const votes = await readVotes();
    votes[slug] = (votes[slug] || 0) + 1;

    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(VOTES_FILE, JSON.stringify(votes, null, 2), "utf8");

    return NextResponse.json({ ok: true, votes });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not save vote." }, { status: 500 });
  }
}
