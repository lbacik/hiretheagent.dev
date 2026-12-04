"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, ChevronDown } from "lucide-react";

import type { AgentRepo } from "@/lib/releases";
import type { ReleaseNotes } from "@/lib/release-notes";
import { ChangeTitle } from "./ChangeTitle";

export type VersionBarRelease = {
  name: string;
  date: string;
  fresh: boolean;
  notes: ReleaseNotes;
  htmlUrl: string;
};

export type VersionBarEntry = {
  agent: AgentRepo;
  release: VersionBarRelease;
};

function ReleaseNotesView({ notes }: { notes: ReleaseNotes }) {
  if (notes.kind === "maintenance") {
    return (
      <p className="mb-3 text-sm text-slate-500 italic">
        Maintenance release, no user-facing changes.
      </p>
    );
  }
  if (notes.kind === "fallback") {
    return (
      <p className="mb-3 text-sm text-slate-700 whitespace-pre-line">
        {notes.text}
      </p>
    );
  }
  return (
    <>
      {notes.categories.map((category) => (
        <div key={category.title} className="mb-3">
          <h4 className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 mb-1">
            {category.title}
          </h4>
          <ul className="space-y-1 text-sm text-slate-700">
            {category.changes.map((change) => (
              <li key={change.prNumber} className="flex gap-2">
                <span aria-hidden="true" className="text-slate-400 shrink-0">
                  –
                </span>
                <span className="min-w-0 break-words">
                  <ChangeTitle title={change.title} />{" "}
                  <a
                    href={change.prUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-slate-400 hover:text-blue-600"
                  >
                    #{change.prNumber}
                  </a>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

function AgentReleaseSummary({
  agent,
  release,
}: {
  agent: AgentRepo;
  release: VersionBarRelease;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 sm:gap-2 text-slate-600 min-w-0">
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
          release.fresh ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />
      <span className="truncate">{agent}</span>
      {agent === "coding-agent" && (
        <span className="shrink-0 rounded-md border border-blue-200 bg-blue-50 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-blue-700">
          Beta
        </span>
      )}
      <span className="shrink-0 rounded-md border border-slate-300 bg-slate-100 px-1.5 py-px font-semibold text-slate-900">
        {release.name}
      </span>
      <span className="hidden lg:inline shrink-0 text-slate-400">
        {release.date}
      </span>
    </span>
  );
}

export function VersionBars({ entries }: { entries: VersionBarEntry[] }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const toggleId =
    entries.length === 1 ? entries[0].agent : "all";

  return (
    <div
      ref={containerRef}
      data-version-bar=""
      className="sticky top-16 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/90"
    >
      <div className="max-w-6xl mx-auto px-6 py-1.5 sm:py-0 sm:h-8 flex items-center justify-between gap-3 text-xs font-mono">
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 min-w-0">
          {entries.map((entry, index) => (
            <Fragment key={entry.agent}>
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block h-3.5 w-px bg-slate-300/80 shrink-0"
                />
              )}
              <AgentReleaseSummary
                agent={entry.agent}
                release={entry.release}
              />
            </Fragment>
          ))}
        </div>

        <button
          type="button"
          data-version-bar-toggle={toggleId}
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls="version-bar-details"
          className="inline-flex shrink-0 items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
        >
          What&apos;s new
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {open && (
        <div
          id="version-bar-details"
          className="absolute inset-x-0 top-full border-b border-slate-200 bg-white shadow-lg shadow-slate-900/5 max-h-[calc(100dvh-7rem)] overflow-y-auto"
        >
          <div className="max-w-6xl mx-auto px-6 py-5">
            <div
              className={`grid grid-cols-1 gap-6 ${
                entries.length > 1
                  ? "md:grid-cols-2 md:gap-0 md:divide-x md:divide-slate-200/80"
                  : "sm:max-w-md sm:ml-auto"
              }`}
            >
              {entries.map((entry, index) => {
                const changeLogHref =
                  entry.agent === "simple-coding-agent"
                    ? "#changelog"
                    : `#changelog-${entry.agent}`;

                return (
                  <div
                    key={entry.agent}
                    className={`min-w-0 flex flex-col justify-between text-left ${
                      entries.length > 1
                        ? index === 0
                          ? "md:pr-8"
                          : "pt-5 border-t border-slate-100 md:pt-0 md:border-t-0 md:pl-8"
                        : ""
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 pb-3 mb-3 border-b border-slate-100 text-xs font-mono">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            entry.release.fresh
                              ? "bg-emerald-500"
                              : "bg-slate-400"
                          }`}
                        />
                        <span className="font-semibold text-slate-900">
                          {entry.agent}
                        </span>
                        {entry.agent === "coding-agent" && (
                          <span className="shrink-0 rounded-md border border-blue-200 bg-blue-50 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-blue-700">
                            Beta
                          </span>
                        )}
                        <span className="shrink-0 rounded-md border border-slate-300 bg-slate-100 px-1.5 py-px font-semibold text-slate-900">
                          {entry.release.name}
                        </span>
                        <span className="text-slate-400">
                          {entry.release.date}
                        </span>
                      </div>

                      <ReleaseNotesView notes={entry.release.notes} />
                    </div>

                    <div className="flex items-center gap-4 pt-3 mt-1 border-t border-slate-100 text-xs font-mono">
                      <a
                        href={changeLogHref}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center text-blue-600 hover:text-blue-700 font-semibold"
                      >
                        Full Change log
                        <ArrowDown className="w-3.5 h-3.5 ml-0.5" />
                      </a>
                      <a
                        href={entry.release.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-slate-500 hover:text-slate-700"
                      >
                        Release on GitHub
                        <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
