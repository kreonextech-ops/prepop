import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { FLAVOURS } from "@/data/flavours";

interface WaitlistEntry {
  email: string;
  favouriteFlavour: string;
  joinedAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const WAITLIST_FILE = path.join(DATA_DIR, "waitlist.json");
const BASE_COUNT = 248;

async function readEntries(): Promise<WaitlistEntry[]> {
  try {
    const raw = await fs.readFile(WAITLIST_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeEntries(entries: WaitlistEntry[]) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(WAITLIST_FILE, JSON.stringify(entries, null, 2), "utf8");
}

export async function GET() {
  const entries = await readEntries();
  return NextResponse.json({ count: BASE_COUNT + entries.length });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawEmail = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const rawFlavour =
      typeof body?.favouriteFlavour === "string" ? body.favouriteFlavour.trim() : "";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(rawEmail)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const validSlug = FLAVOURS.some((f) => f.slug === rawFlavour) ? rawFlavour : "peri-peri";
    const entries = await readEntries();
    const existing = entries.find((e) => e.email === rawEmail);

    if (existing) {
      if (rawFlavour && existing.favouriteFlavour !== validSlug) {
        existing.favouriteFlavour = validSlug;
        await writeEntries(entries);
      }
      return NextResponse.json({
        ok: true,
        alreadyJoined: true,
        code: "POP10",
        count: BASE_COUNT + entries.length,
        favouriteFlavour: existing.favouriteFlavour,
      });
    }

    entries.push({
      email: rawEmail,
      favouriteFlavour: validSlug,
      joinedAt: new Date().toISOString(),
    });
    await writeEntries(entries);

    return NextResponse.json({
      ok: true,
      alreadyJoined: false,
      code: "POP10",
      count: BASE_COUNT + entries.length,
      favouriteFlavour: validSlug,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
