import {
  AGENT_REPOS,
  formatReleaseDate,
  getCurrentRelease,
  getStableReleases,
  isFreshRelease,
} from "@/lib/releases";
import { parseReleaseNotes } from "@/lib/release-notes";
import { VersionBars, type VersionBarEntry } from "./VersionBar";

// Thin sticky stack below the Header showing each agent's Current Release
// (`simple-coding-agent` on top, `coding-agent` directly underneath).
// Current Releases are resolved in parallel on the server; open/close toggle
// state lives in the client VersionBars so opening one closes the other.
// Each bar renders nothing while its repository has no Release (the API
// answers `200 []` until the Release backfill runs).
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
