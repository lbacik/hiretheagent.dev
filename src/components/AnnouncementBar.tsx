import {
  AGENT_REPOS,
  formatReleaseDate,
  getCurrentRelease,
  getStableReleases,
  isFreshRelease,
} from "@/lib/releases";
import { parseReleaseNotes } from "@/lib/release-notes";
import { VersionBars, type VersionBarEntry } from "./VersionBar";

// Thin single-line sticky bar below the Header showing each agent's Current
// Release side by side (`simple-coding-agent` and `coding-agent`), expanding
// into a two-column "What's new" panel. Current Releases are resolved in
// parallel on the server; an agent with no Release is omitted.
export async function AnnouncementBar() {
  const now = new Date();
  const entries = (
    await Promise.all(
      AGENT_REPOS.map(async (agent): Promise<VersionBarEntry | null> => {
        const current = getCurrentRelease(await getStableReleases(agent));
        if (!current) return null;
        return {
          agent,
          release: {
            name: current.name,
            date: formatReleaseDate(current.createdAt),
            fresh: isFreshRelease(current, now),
            notes: parseReleaseNotes(current.body),
            htmlUrl: current.htmlUrl,
          },
        };
      }),
    )
  ).filter((entry): entry is VersionBarEntry => entry !== null);

  if (entries.length === 0) return null;

  return <VersionBars entries={entries} />;
}
