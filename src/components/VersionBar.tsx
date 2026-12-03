"use client";

import { useEffect, useRef, useState } from "react";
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
                <span aria-hidden="true" className="text-slate-400">
                  –
                </span>
                <span>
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

export function VersionBarRow({
  agent,
  release,
  open,
  onToggle,
  onClose,
  zIndexClass,
}: {
  agent: AgentRepo;
  release: VersionBarRelease;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  zIndexClass: string;
}) {
  const changeLogHref =
    agent === "simple-coding-agent" ? "#changelog" : `#changelog-${agent}`;

  return (
    <div
      data-version-bar={agent}
      className={`relative ${zIndexClass} bg-white/90 backdrop-blur-md border-b border-slate-200/90`}
    >
      <div className="max-w-6xl mx-auto px-6 h-8 flex items-center justify-between text-xs font-mono">
        <span className="inline-flex items-center gap-2 text-slate-600 min-w-0">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${release.fresh ? "bg-emerald-500" : "bg-slate-400"}`}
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
          <span className="hidden sm:inline shrink-0 text-slate-400">
            {release.date}
          </span>
        </span>
        <button
          type="button"
          data-version-bar-toggle={agent}
          onClick={onToggle}
          aria-expanded={open}
          className="inline-flex shrink-0 items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold"
        >
          What&apos;s new
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {open && (
        <div className="absolute inset-x-0 top-full border-b border-slate-200 bg-white shadow-lg shadow-slate-900/5">
          <div className="max-w-6xl mx-auto px-6 py-4 sm:flex sm:justify-end">
            <div className="sm:w-96 text-left">
              <ReleaseNotesView notes={release.notes} />
              <div className="flex items-center gap-4 pt-2 border-t border-slate-100 text-xs font-mono">
                <a
                  href={changeLogHref}
                  onClick={onClose}
                  className="inline-flex items-center text-blue-600 hover:text-blue-700 font-semibold"
                >
                  Full Change log
                  <ArrowDown className="w-3.5 h-3.5 ml-0.5" />
                </a>
                <a
                  href={release.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-slate-500 hover:text-slate-700"
                >
                  Release on GitHub
                  <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function VersionBars({ entries }: { entries: VersionBarEntry[] }) {
  const [openAgent, setOpenAgent] = useState<AgentRepo | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openAgent) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenAgent(null);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenAgent(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openAgent]);

  return (
    <div ref={containerRef} className="sticky top-16 z-20">
      {entries.map((entry, index) => (
        <VersionBarRow
          key={entry.agent}
          agent={entry.agent}
          release={entry.release}
          open={openAgent === entry.agent}
          onToggle={() =>
            setOpenAgent((current) =>
              current === entry.agent ? null : entry.agent,
            )
          }
          onClose={() => setOpenAgent(null)}
          zIndexClass={index === 0 ? "z-20" : "z-10"}
        />
      ))}
    </div>
  );
}
