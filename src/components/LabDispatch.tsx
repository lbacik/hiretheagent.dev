"use client";

import Link from "next/link";

const AGENT_ORCHESTRATOR_URL = "https://github.com/lbacik/agent-orchestrator";
const CODING_AGENT_URL = "https://github.com/lbacik/coding-agent";

export function LabDispatch() {
  return (
    <div className="mt-6 mx-auto max-w-2xl rounded-2xl border border-amber-300 bg-amber-50/70 p-3 sm:px-4 sm:py-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0 mt-1 sm:mt-0" aria-hidden="true" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-bold uppercase tracking-wider text-amber-900 bg-amber-200/90 px-2 py-0.5 rounded text-[10px] leading-tight">
              LAB DISPATCH
            </span>
            <span className="font-mono font-bold text-xs text-slate-900">Active Development:</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-600 font-sans leading-normal">
            Single-host{" "}
            <Link
              href={AGENT_ORCHESTRATOR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-slate-900 hover:text-blue-600 underline decoration-amber-400/80 underline-offset-2"
            >
              Agent Orchestrator
            </Link>{" "}
            &amp; graph-driven{" "}
            <Link
              href={CODING_AGENT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-slate-900 hover:text-blue-600 underline decoration-amber-400/80 underline-offset-2"
            >
              coding agent &apos;Rex&apos;
            </Link>{" "}
            <span className="inline-block font-mono font-bold uppercase tracking-wider text-blue-700 bg-blue-100/90 border border-blue-200 px-1.5 py-px rounded text-[10px] align-baseline">
              Beta
            </span>
            .
          </p>
        </div>
      </div>
      <a
        href="#roadmap"
        className="inline-flex items-center justify-center gap-1 shrink-0 w-32 h-8 font-mono text-xs leading-none font-semibold text-amber-50 bg-amber-900 hover:bg-amber-950 active:bg-amber-950 px-3 rounded-xl transition-colors shadow-sm self-start sm:self-center whitespace-nowrap"
      >
        Roadmap <span aria-hidden="true">↓</span>
      </a>
    </div>
  );
}
