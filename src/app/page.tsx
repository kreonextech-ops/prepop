import { promises as fs } from "fs";
import path from "path";
import { PrelaunchClient } from "@/components/PrelaunchClient";

export const dynamic = "force-dynamic";

const DEFAULT_VOTES: Record<string, number> = {
  "peri-peri": 84,
  "cheddar-cheese": 76,
  "pink-salt": 42,
  "cream-and-onion": 68,
  "raw-makhana": 39,
};

async function getInitialData() {
  const dataDir = path.join(process.cwd(), "data");
  let waitlistCount = 248;
  let votes = { ...DEFAULT_VOTES };

  try {
    const rawWaitlist = await fs.readFile(path.join(dataDir, "waitlist.json"), "utf8");
    const parsed = JSON.parse(rawWaitlist);
    if (Array.isArray(parsed)) waitlistCount = 248 + parsed.length;
  } catch {
    // use base count
  }

  try {
    const rawVotes = await fs.readFile(path.join(dataDir, "votes.json"), "utf8");
    const parsed = JSON.parse(rawVotes);
    if (parsed && typeof parsed === "object") {
      votes = { ...DEFAULT_VOTES, ...parsed };
    }
  } catch {
    // use defaults
  }

  return { waitlistCount, votes };
}

export default async function HomePage() {
  const { waitlistCount, votes } = await getInitialData();
  return (
    <PrelaunchClient
      initialWaitlistCount={waitlistCount}
      initialVotes={votes}
    />
  );
}
