import { buildChangeLogRows, type ChangeLogRow } from "@/lib/change-log";
import {
  AGENT_REPOS,
  getCurrentRelease,
  getStableReleases,
  type AgentRepo,
} from "@/lib/releases";
import { ChangeLogFeed } from "./ChangeLogFeed";

type ChangeLogColumn = {
  agent: AgentRepo;
  currentReleaseName: string | undefined;
  rows: ChangeLogRow[];
};

// Server half of the Change log section: per-agent feeds of Changes across
// Releases (`simple-coding-agent` in the first column, `coding-agent` in the
// second column), directly below the newsletter form and above Active Projects.
// Each column renders nothing while its repository has no Release (the API
// answers `200 []` until the Release backfill runs); the section renders
// nothing when neither repository has a Release.
export async function ChangeLog() {
  const columns = (
    await Promise.all(
      AGENT_REPOS.map(async (agent): Promise<ChangeLogColumn | null> => {
        const releases = await getStableReleases(agent);
        if (releases.length === 0) return null;
        return {
          agent,
          currentReleaseName: getCurrentRelease(releases)?.name,
          rows: buildChangeLogRows(releases),
        };
      }),
    )
  ).filter((column): column is ChangeLogColumn => column !== null);

  if (columns.length === 0) return null;

  const multiColumn = columns.length > 1;

  return (
    <section id="changelog" className="mt-16 sm:mt-24 scroll-mt-36">
      <div className={multiColumn ? "max-w-2xl lg:max-w-6xl mx-auto" : "max-w-2xl mx-auto"}>
        <div className="text-center mb-6">
          <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500">
            Change log
          </h2>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            What changed in each agent Release.
          </p>
        </div>

        <div
          className={
            multiColumn
              ? "grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-6 xl:gap-8 items-start"
              : undefined
          }
        >
          {columns.map((column) => (
            <div
              key={column.agent}
              id={`changelog-${column.agent}`}
              className="min-w-0 scroll-mt-36 lg:scroll-mt-48"
            >
              <ChangeLogFeed
                agent={column.agent}
                currentReleaseName={column.currentReleaseName}
                rows={column.rows}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
