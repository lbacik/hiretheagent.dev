"use client";

// THROWAWAY UI PROTOTYPE (Round 2 — Refining Variant B)
// Plan: Three structural sub-variants of Variant B (Split Comparison Sheet)
// integrating `simple-coding-agent`'s Agent work cycle diagram on the left and
// `coding-agent`'s `triage` / `implement` / `merge` route diagrams (copied
// locally from `lbacik/agent-workflows`) on the right, switchable via
// `?variant=B1|B2|B3` (with `?variant=B` aliasing `B1`) on `/`.

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  Code2,
  Cpu,
  FileCode2,
  GitBranch,
  GitMerge,
  GitPullRequest,
  ListChecks,
  Maximize2,
  ShieldCheck,
  Terminal,
  Workflow,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  PrototypeSwitcher,
  type PrototypeVariantMeta,
} from "./PrototypeSwitcher";

const VARIANTS: readonly PrototypeVariantMeta[] = [
  { key: "B1", name: "B · Visual Diagrams Band" },
  { key: "B2", name: "B · Inline Workflow Thumbnails" },
  { key: "B3", name: "B · Bottom Diagrams Gallery" },
] as const;

type VariantKey = "B1" | "B2" | "B3";

function normalizeVariant(raw: string | null): VariantKey {
  const upper = raw?.toUpperCase();
  if (upper === "B2") return "B2";
  if (upper === "B3") return "B3";
  return "B1";
}

function GithubMark({
  className = "w-3.5 h-3.5 fill-current",
}: {
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

const SIMPLE_AGENT = {
  repo: "simple-coding-agent",
  fullRepo: "lbacik/simple-coding-agent",
  url: "https://github.com/lbacik/simple-coding-agent",
  status: "Available",
  archetype: "Single-Process Runner",
  tagline: "Fastest path from a labeled GitHub issue to a verified PR.",
  tags: [
    "Single-Process",
    "Claude Agent SDK",
    "Auto-Rebase",
    "Worker Pools",
    "Meta / Anthropic",
  ],
  configSnippet: `# .env (single-process defaults)
TARGET_REPO=owner/repo
GITHUB_TOKEN=github_pat_...
META_API_KEY=...
MAX_AUTO_CONTINUATIONS=2
MAX_CONFLICT_ATTEMPTS=2
WORKER_ID=worker-a`,
} as const;

const CODING_AGENT = {
  repo: "coding-agent",
  fullRepo: "lbacik/coding-agent",
  url: "https://github.com/lbacik/coding-agent",
  status: "Beta",
  archetype: "Declarative Step-Workflow Worker",
  tagline:
    "Declarative YAML step graphs for triage, implementation, and merge recovery.",
  tags: [
    "YAML v4 Workflows",
    "Triage · Implement · Merge",
    "4-Meter Ceilings",
    "Read-Only Rootfs",
    "JUnit Evidence",
  ],
  configSnippet: `# workflow.yml (version: 4 · agent-workflows)
workflows:
  implement:
    input: { type: issue, label: ready-for-agent }
    limits: { cost-usd: 10, tokens: 2000000, tool-calls: 300, wall-clock-minutes: 45 }
    steps:
      implement: { agent: { instructions: [skill: implement] }, routes: { done: validate } }
      validate:  { operation: run-validation, routes: { passed: push, failed: implement } }`,
} as const;

interface DiagramDescriptor {
  id: string;
  agent: "simple-coding-agent" | "coding-agent";
  shortLabel: string;
  title: string;
  desc: string;
  triggerLabel: string;
  summary: string;
  src: string;
  sourceUrl: string;
  sourceLabel: string;
  defaultZoom?: number;
}

const SIMPLE_DIAGRAM: DiagramDescriptor = {
  id: "simple-lifecycle",
  agent: "simple-coding-agent",
  shortLabel: "Agent work cycle",
  title: "Agent Work Cycle: simple-coding-agent",
  desc: "Detailed lifecycle state machine: Startup, Polling, Claimed, Model Running (TDD, implement, code-review), Push & Outcomes",
  triggerLabel: "ready-for-agent",
  summary:
    "Startup & polling → Claimed → Setup → Model running (implement, tdd, code-review) → Push, PR & cleanup",
  src: "/charts/agent-lifecycle-en.svg",
  sourceUrl: "https://github.com/lbacik/simple-coding-agent",
  sourceLabel: "lbacik/simple-coding-agent",
  defaultZoom: 100,
};

const CODING_WORKFLOW_DIAGRAMS: readonly DiagramDescriptor[] = [
  {
    id: "triage",
    agent: "coding-agent",
    shortLabel: "triage",
    title: "coding-agent Workflow: triage (triage-v4)",
    desc: "Issue labelled agent:triage → triage document on the issue & draft PR; ends triaged (optionally relayed to implement), needs-info, or ready-for-human",
    triggerLabel: "agent:triage",
    summary:
      "Issue in → triage brief / notes / recommendation on issue & draft PR → optional relay to implement",
    src: "/charts/coding-agent-triage-routes.svg",
    sourceUrl:
      "https://github.com/lbacik/agent-workflows/blob/main/triage-v4/diagram.routes.md",
    sourceLabel: "agent-workflows/triage-v4",
    defaultZoom: 120,
  },
  {
    id: "implement",
    agent: "coding-agent",
    shortLabel: "implement",
    title: "coding-agent Workflow: implement (implement-v4)",
    desc: "Issue labelled ready-for-agent (or relay:implement) → preflight, agent implement, validation loop, push, open PR with auto-merge armed, plus AI & hard handoffs",
    triggerLabel: "ready-for-agent",
    summary:
      "Preflight → implement ↔ validate fix-up loop → push → open PR & arm auto-merge (or AI/hard handoff)",
    src: "/charts/coding-agent-implement-routes.svg",
    sourceUrl:
      "https://github.com/lbacik/agent-workflows/blob/main/implement-v4/diagram.routes.md",
    sourceLabel: "agent-workflows/implement-v4",
    defaultZoom: 120,
  },
  {
    id: "merge",
    agent: "coding-agent",
    shortLabel: "merge",
    title: "coding-agent Workflow: merge (merge-v4)",
    desc: "Open PR labelled agent:merge with failing/missing CI → check, fix & self-review, sync with base, conflict resolution & CI confirmation via CI Resume",
    triggerLabel: "agent:merge",
    summary:
      "PR CI entry → check & fix ↔ self-review → sync with base & resolve conflicts → confirm green CI",
    src: "/charts/coding-agent-merge-routes.svg",
    sourceUrl:
      "https://github.com/lbacik/agent-workflows/blob/main/merge-v4/diagram.routes.md",
    sourceLabel: "agent-workflows/merge-v4",
    defaultZoom: 160,
  },
] as const;

type CodingWorkflowId = "triage" | "implement" | "merge";

const WORKFLOW_ICON_MAP = {
  triage: ListChecks,
  implement: Code2,
  merge: GitMerge,
} as const;

const COMPARISON_ROWS = [
  {
    id: "workflow-model",
    dimension: "Workflow Model",
    icon: GitBranch,
    simple:
      "Opinionated, fixed /implement pipeline — issue in, verified PR out. Automatic conflict rebase (no LLM call) and optional round-finished continuations.",
    coding:
      "Declarative version: 4 YAML step graphs with custom routes, fix-up loops, Relays, and AI/hard handoffs — ships ready-made triage, implement, and merge definitions.",
  },
  {
    id: "safety",
    dimension: "Safety & Governance",
    icon: ShieldCheck,
    simple:
      "PreToolUse guard denies git push / gh pr merge / gh issue close; session process reaping (SCA_ATTEMPT_ID), pinned skill hashes, and redacted JSONL logs.",
    coding:
      "Runs on a --read-only rootfs (non-root uid 1000), two-layer Docker images with a Toolchain Matrix, offline Skill Bundle verification, and 4-meter Attempt Ceilings.",
  },
  {
    id: "validation",
    dimension: "Validation & Evidence",
    icon: FileCode2,
    simple:
      "Target repo provides simple-coding-agent-profile.yml with setup and check commands acting as baseline and final completion gates.",
    coding:
      "Schema-2 project-profile.yml enforces JUnit XML evidence, reporting executed test counts and individual failing test IDs directly to fix-up rounds.",
  },
  {
    id: "ops",
    dimension: "Operations & Scaling",
    icon: Cpu,
    simple:
      "Single-process container with atomic attempt.json crash recovery, agentctl control socket, and shared-login worker pools via WORKER_ID / PEER_LOGINS.",
    coding:
      "Fail-fast CLI suite (config validate, startup-check, preflight, provider-check), durable Run Ledger, and structured per-turn Contract Event logs.",
  },
] as const;

/* ============================================================================
   ZOOMABLE DIAGRAM LIGHTBOX (<dialog>)
   Matches InteractiveWorkflow's modal look & interaction: zoom -/+/Fit, drag
   to pan when zoomed, Esc/backdrop close, plus in-modal triage/implement/merge
   tabs and Mermaid route legend when viewing coding-agent workflows.
   ============================================================================ */
const MIN_ZOOM = 100;
const MAX_ZOOM = 300;
const ZOOM_STEP = 25;

function clampZoom(val: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, val));
}

function DiagramLightbox({
  diagram,
  onSelectDiagram,
  onClose,
}: {
  diagram: DiagramDescriptor | null;
  onSelectDiagram: (next: DiagramDescriptor) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(100);
  const [isPanning, setIsPanning] = useState(false);
  const panStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  }>({ active: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (diagram) {
      setZoom(diagram.defaultZoom ?? 100);
      if (!dialog.open) {
        dialog.showModal();
      }
      if (viewportRef.current) {
        viewportRef.current.scrollTop = 0;
        viewportRef.current.scrollLeft = 0;
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [diagram]);

  const handleDialogClick = (e: ReactMouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      dialogRef.current.close();
    }
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDialogElement>) => {
    if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      setZoom((z) => clampZoom(z + ZOOM_STEP));
    } else if (e.key === "-") {
      e.preventDefault();
      setZoom((z) => clampZoom(z - ZOOM_STEP));
    } else if (e.key === "0") {
      e.preventDefault();
      setZoom(MIN_ZOOM);
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (zoom <= MIN_ZOOM || !viewportRef.current) return;
    panStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: viewportRef.current.scrollLeft,
      scrollTop: viewportRef.current.scrollTop,
    };
    setIsPanning(true);
    viewportRef.current.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!panStateRef.current.active || !viewportRef.current) return;
    const dx = e.clientX - panStateRef.current.startX;
    const dy = e.clientY - panStateRef.current.startY;
    viewportRef.current.scrollLeft = panStateRef.current.scrollLeft - dx;
    viewportRef.current.scrollTop = panStateRef.current.scrollTop - dy;
  };

  const endPan = () => {
    panStateRef.current.active = false;
    setIsPanning(false);
  };

  const isCodingAgent = diagram?.agent === "coding-agent";

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="agents-diagram-modal-title"
      onClose={onClose}
      onClick={handleDialogClick}
      onKeyDown={handleKeyDown}
      className="m-auto w-[96vw] max-w-[1840px] h-[94vh] max-h-[94vh] bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700 p-0 overflow-hidden backdrop:bg-slate-950/85 backdrop:backdrop-blur-md open:flex open:flex-col"
    >
      {diagram && (
        <>
          {/* Modal Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-2.5 sm:py-3 bg-slate-950 text-white border-b border-slate-800 shrink-0">
            <div className="min-w-0 pr-2 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="agents-diagram-modal-title"
                  className="font-display font-bold text-sm sm:text-base text-white truncate"
                >
                  {diagram.title}
                </h2>
                <a
                  href={diagram.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-blue-400 hover:text-blue-300 shrink-0"
                >
                  <span>{diagram.sourceLabel}</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
              <p className="hidden sm:block text-[11px] font-mono text-slate-400 truncate mt-0.5">
                {diagram.desc}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 font-mono text-xs">
              {/* Quick workflow switcher inside lightbox when viewing coding-agent diagrams */}
              {isCodingAgent && (
                <div
                  role="tablist"
                  aria-label="Switch coding-agent workflow diagram"
                  className="inline-flex items-center rounded-lg bg-slate-900 border border-slate-700 p-0.5"
                >
                  {CODING_WORKFLOW_DIAGRAMS.map((wf) => {
                    const active = wf.id === diagram.id;
                    return (
                      <button
                        key={wf.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onSelectDiagram(wf)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? "bg-indigo-600 text-white"
                            : "text-slate-300 hover:text-white hover:bg-slate-800"
                        }`}
                      >
                        {wf.shortLabel}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Zoom Toolbar */}
              <div
                role="group"
                aria-label="Diagram zoom controls"
                className="inline-flex items-center rounded-lg bg-slate-900 border border-slate-700 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setZoom((z) => clampZoom(z - ZOOM_STEP))}
                  disabled={zoom <= MIN_ZOOM}
                  className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                  title="Zoom out (-)"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-[11px] font-semibold text-slate-200 tabular-nums select-none min-w-[3.25rem] text-center">
                  {zoom}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => clampZoom(z + ZOOM_STEP))}
                  disabled={zoom >= MAX_ZOOM}
                  className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                  title="Zoom in (+)"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setZoom((z) =>
                      z === MIN_ZOOM ? Math.max(150, diagram.defaultZoom ?? 150) : MIN_ZOOM,
                    )
                  }
                  className="ml-0.5 px-2 py-1 rounded-md text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer border-l border-slate-800"
                >
                  {zoom === MIN_ZOOM ? "150%" : "Fit"}
                </button>
              </div>

              <button
                type="button"
                autoFocus
                onClick={() => dialogRef.current?.close()}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="Close (Esc)"
                aria-label="Close zoomed diagram"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable + Drag-to-Pan Viewport */}
          <div
            ref={viewportRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endPan}
            onPointerCancel={endPan}
            onPointerLeave={endPan}
            className={`p-3 sm:p-5 overflow-auto flex-1 flex bg-slate-950/60 select-none ${
              zoom > MIN_ZOOM
                ? isPanning
                  ? "cursor-grabbing"
                  : "cursor-grab"
                : ""
            }`}
          >
            <div
              className="m-auto shrink-0 transition-[width] duration-150 ease-out"
              style={{ width: `${zoom}%` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={diagram.src}
                alt={diagram.title}
                draggable={false}
                className="w-full h-auto block rounded-lg shadow-md bg-white"
              />
            </div>
          </div>

          {/* Legend Footer for coding-agent route charts */}
          {isCodingAgent && (
            <div className="px-4 sm:px-5 py-2 bg-slate-950 border-t border-slate-800 text-[11px] font-mono text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1 shrink-0">
              <span>
                <strong className="text-slate-200">[[box]]</strong> agent step
              </span>
              <span>
                <strong className="text-slate-200">[box]</strong> runtime operation
              </span>
              <span>
                <strong className="text-slate-200">──▶</strong> own route
              </span>
              <span>
                <strong className="text-slate-200">┈▶</strong> default route
              </span>
              <span>
                <strong className="text-slate-200">━━▶</strong> inherit conversation
              </span>
              <span className="ml-auto hidden md:inline text-slate-500">
                Use + / − to zoom, drag to pan
              </span>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}

/* ============================================================================
   SHARED SHELL PARTS FOR VARIANT B SUB-VARIANTS
   ============================================================================ */
function SplitSheetShell({
  showConfig,
  onToggleConfig,
  children,
}: {
  showConfig: boolean;
  onToggleConfig: () => void;
  children: React.ReactNode;
}) {
  return (
    <section
      id="agents"
      aria-labelledby="agents-heading-b"
      className="mt-14 sm:mt-20 max-w-5xl lg:max-w-6xl mx-auto scroll-mt-32 text-left"
    >
      {/* Unified Architectural Frame (mirrors Delivery Workflow frame) */}
      <div className="rounded-3xl bg-blue-100/70 ring-1 ring-blue-200 shadow-soft p-2 sm:p-2.5">
        {/* Top Toolbar */}
        <div className="px-3 py-2 sm:px-4 sm:py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white border border-blue-200 text-blue-600 shadow-2xs">
              <GitPullRequest className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="agents-heading-b"
                className="font-display font-bold text-sm sm:text-base text-slate-950 leading-tight"
              >
                Available Agents — Side-by-Side Comparison
              </h2>
              <p className="text-[11px] font-mono text-slate-600">
                Choose the fixed single-process runner or the declarative YAML step-workflow engine
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleConfig}
            aria-pressed={showConfig}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-semibold transition-all cursor-pointer ${
              showConfig
                ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                : "bg-white/90 hover:bg-white text-slate-700 border-blue-200/90"
            }`}
          >
            <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {showConfig ? "Hide config shape" : "Compare config shape"}
            </span>
          </button>
        </div>

        {/* Inner Unified Sheet */}
        <div className="rounded-2xl bg-white border border-blue-200/80 overflow-hidden">
          {/* Split Identity Banner */}
          <div className="relative grid grid-cols-1 md:grid-cols-2 md:divide-x divide-slate-200 border-b border-slate-200 bg-blueprint-panel">
            {/* Center VS Pill on Desktop */}
            <div
              aria-hidden="true"
              className="hidden md:flex items-center justify-center absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-slate-300 shadow-sm font-mono text-[10px] font-extrabold text-slate-500 uppercase"
            >
              vs
            </div>

            {/* Left Header: simple-coding-agent */}
            <div className="p-5 sm:p-6 md:pr-9 flex flex-col gap-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
                    <Terminal className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-mono font-extrabold text-base sm:text-lg text-slate-950 truncate">
                      {SIMPLE_AGENT.repo}
                    </h3>
                    <div className="text-[11px] font-mono text-emerald-700 font-semibold">
                      {SIMPLE_AGENT.archetype}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 shrink-0 px-2.5 py-0.5 rounded-full bg-emerald-100/90 text-emerald-800 border border-emerald-300/80 text-[10px] font-mono font-bold uppercase tracking-wide">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                  {SIMPLE_AGENT.status}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {SIMPLE_AGENT.tagline}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SIMPLE_AGENT.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded bg-white/90 border border-slate-200 text-[10px] font-mono font-semibold text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Header: coding-agent */}
            <div className="p-5 sm:p-6 md:pl-9 border-t md:border-t-0 border-slate-200 flex flex-col gap-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
                    <Workflow className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-mono font-extrabold text-base sm:text-lg text-slate-950 truncate">
                      {CODING_AGENT.repo}
                    </h3>
                    <div className="text-[11px] font-mono text-indigo-700 font-semibold">
                      {CODING_AGENT.archetype}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 shrink-0 px-2.5 py-0.5 rounded-full bg-blue-100/90 text-blue-800 border border-blue-300/80 text-[10px] font-mono font-bold uppercase tracking-wide">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                  {CODING_AGENT.status}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {CODING_AGENT.tagline}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CODING_AGENT.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded bg-white/90 border border-slate-200 text-[10px] font-mono font-semibold text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Side-by-Side Config Shape Peek */}
          {showConfig && (
            <div className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-slate-800 bg-slate-950 text-slate-200 border-b border-slate-200">
              <div className="p-4 sm:p-5 overflow-x-auto">
                <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold mb-2">
                  simple-coding-agent • .env
                </div>
                <pre className="text-[11px] font-mono leading-relaxed text-slate-300">
                  <code>{SIMPLE_AGENT.configSnippet}</code>
                </pre>
              </div>
              <div className="p-4 sm:p-5 border-t md:border-t-0 border-slate-800 overflow-x-auto">
                <div className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 font-bold mb-2">
                  coding-agent • workflow.yml (v4)
                </div>
                <pre className="text-[11px] font-mono leading-relaxed text-slate-300">
                  <code>{CODING_AGENT.configSnippet}</code>
                </pre>
              </div>
            </div>
          )}

          {children}

          {/* Split Footer CTA Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-slate-200 border-t border-slate-200 bg-slate-50/90">
            <div className="px-5 py-3.5 sm:px-6 flex items-center justify-between gap-3">
              <span className="text-[11px] font-mono text-slate-500 truncate">
                Best for: fast drop-in issue automation
              </span>
              <a
                href={SIMPLE_AGENT.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 shrink-0 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-emerald-400 hover:text-emerald-700 text-slate-800 font-mono text-xs font-bold shadow-2xs transition-colors"
              >
                <GithubMark className="w-3.5 h-3.5 fill-current" />
                <span>View repo</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
            <div className="px-5 py-3.5 sm:px-6 border-t md:border-t-0 border-slate-200 flex items-center justify-between gap-3">
              <span className="text-[11px] font-mono text-slate-500 truncate">
                Best for: custom YAML graphs (triage, implement, merge)
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href="https://github.com/lbacik/agent-workflows"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-700 text-slate-600 font-mono text-[11px] font-semibold transition-colors"
                >
                  <span>workflows</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </a>
                <a
                  href={CODING_AGENT.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-indigo-400 hover:text-indigo-700 text-slate-800 font-mono text-xs font-bold shadow-2xs transition-colors"
                >
                  <GithubMark className="w-3.5 h-3.5 fill-current" />
                  <span>View repo</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   VARIANT B1 — Visual Diagrams Band (Top Preview Deck inside Split Sheet)
   Directly below the identity banner:
   - Left: framed preview of Agent work cycle (`/charts/agent-lifecycle-en.svg`)
   - Right: tabbed switcher (`triage` | `implement` | `merge`) with framed
     preview of the selected local workflow routes diagram
   Clicking either preview opens the full zoom/pan lightbox `<dialog>`.
   ============================================================================ */
export function VariantB1({
  onOpenDiagram,
}: {
  onOpenDiagram: (d: DiagramDescriptor) => void;
}) {
  const [showConfig, setShowConfig] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] =
    useState<CodingWorkflowId>("implement");

  const activeWorkflow =
    CODING_WORKFLOW_DIAGRAMS.find((w) => w.id === selectedWorkflow) ??
    CODING_WORKFLOW_DIAGRAMS[1];

  return (
    <SplitSheetShell
      showConfig={showConfig}
      onToggleConfig={() => setShowConfig((v) => !v)}
    >
      {/* Visual Diagrams Band */}
      <div className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-slate-200 border-b border-slate-200 bg-slate-50/60">
        {/* Left: simple-coding-agent Agent Work Cycle */}
        <div className="p-4 sm:p-5 flex flex-col gap-3 min-w-0">
          <div className="flex items-center justify-between gap-2 min-h-[28px]">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-emerald-800">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Agent work cycle</span>
              <span className="text-slate-400 font-normal">· fixed lifecycle</span>
            </span>
            <code className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              {SIMPLE_DIAGRAM.triggerLabel}
            </code>
          </div>

          <button
            type="button"
            onClick={() => onOpenDiagram(SIMPLE_DIAGRAM)}
            className="group relative rounded-xl border border-slate-200 hover:border-emerald-400 bg-white overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer text-left"
          >
            <div className="h-44 sm:h-48 w-full overflow-hidden bg-white p-2 flex items-start justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={SIMPLE_DIAGRAM.src}
                alt={SIMPLE_DIAGRAM.title}
                className="w-full h-full object-contain object-top transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </div>
            <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-colors flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900/90 text-white text-[11px] font-mono font-semibold px-3 py-1.5 rounded-lg shadow border border-slate-700 inline-flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Inspect full work cycle</span>
              </span>
            </div>
          </button>

          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
            <span className="truncate">{SIMPLE_DIAGRAM.summary}</span>
            <button
              type="button"
              onClick={() => onOpenDiagram(SIMPLE_DIAGRAM)}
              className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-700 hover:text-emerald-900 shrink-0 cursor-pointer"
            >
              <span>Zoom</span>
              <Maximize2 className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right: coding-agent Workflow Routes (triage / implement / merge) */}
        <div className="p-4 sm:p-5 border-t md:border-t-0 border-slate-200 flex flex-col gap-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-h-[28px]">
            <div
              role="tablist"
              aria-label="coding-agent workflow diagrams"
              className="inline-flex items-center rounded-lg bg-white border border-slate-200 p-0.5 shadow-2xs"
            >
              {CODING_WORKFLOW_DIAGRAMS.map((wf) => {
                const active = wf.id === activeWorkflow.id;
                const Icon = WORKFLOW_ICON_MAP[wf.id as CodingWorkflowId];
                return (
                  <button
                    key={wf.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() =>
                      setSelectedWorkflow(wf.id as CodingWorkflowId)
                    }
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-mono text-[11px] font-bold transition-all cursor-pointer ${
                      active
                        ? "bg-indigo-600 text-white shadow-2xs"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="w-3 h-3" aria-hidden="true" />
                    <span>{wf.shortLabel}</span>
                  </button>
                );
              })}
            </div>
            <code className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
              {activeWorkflow.triggerLabel}
            </code>
          </div>

          <button
            type="button"
            onClick={() => onOpenDiagram(activeWorkflow)}
            className="group relative rounded-xl border border-slate-200 hover:border-indigo-400 bg-white overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer text-left"
          >
            <div className="h-44 sm:h-48 w-full overflow-hidden bg-white p-2 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeWorkflow.src}
                alt={activeWorkflow.title}
                className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </div>
            <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-colors flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900/90 text-white text-[11px] font-mono font-semibold px-3 py-1.5 rounded-lg shadow border border-slate-700 inline-flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Inspect {activeWorkflow.shortLabel}-v4 graph</span>
              </span>
            </div>
          </button>

          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
            <span className="truncate">{activeWorkflow.summary}</span>
            <button
              type="button"
              onClick={() => onOpenDiagram(activeWorkflow)}
              className="inline-flex items-center gap-1 font-mono font-semibold text-indigo-700 hover:text-indigo-900 shrink-0 cursor-pointer"
            >
              <span>Zoom</span>
              <Maximize2 className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Synchronized Comparison Rows */}
      <div className="divide-y divide-slate-100">
        {COMPARISON_ROWS.map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.id}
              className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-slate-200/80 hover:bg-slate-50/70 transition-colors"
            >
              <div className="p-4 sm:px-6 sm:py-4 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 mb-1.5">
                  <Icon
                    className="w-3.5 h-3.5 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span>{row.dimension}</span>
                </div>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  {row.simple}
                </p>
              </div>

              <div className="p-4 sm:px-6 sm:py-4 border-t md:border-t-0 border-slate-100 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
                  <Icon
                    className="w-3.5 h-3.5 text-indigo-600"
                    aria-hidden="true"
                  />
                  <span>{row.dimension}</span>
                </div>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  {row.coding}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </SplitSheetShell>
  );
}

/* ============================================================================
   VARIANT B2 — Inline Workflow Thumbnails inside the "Workflow Model" Row
   Compact layout: embeds Stage-03-style clickable diagram thumbnail cards
   directly inside the first comparison row (`Workflow Model`).
   ============================================================================ */
export function VariantB2({
  onOpenDiagram,
}: {
  onOpenDiagram: (d: DiagramDescriptor) => void;
}) {
  const [showConfig, setShowConfig] = useState(false);

  return (
    <SplitSheetShell
      showConfig={showConfig}
      onToggleConfig={() => setShowConfig((v) => !v)}
    >
      <div className="divide-y divide-slate-100">
        {COMPARISON_ROWS.map((row) => {
          const Icon = row.icon;
          const isWorkflowRow = row.id === "workflow-model";

          return (
            <div
              key={row.id}
              className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-slate-200/80 hover:bg-slate-50/70 transition-colors"
            >
              {/* Left Cell */}
              <div className="p-4 sm:px-6 sm:py-4 min-w-0 flex flex-col">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 mb-1.5">
                  <Icon
                    className="w-3.5 h-3.5 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span>{row.dimension}</span>
                </div>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  {row.simple}
                </p>

                {isWorkflowRow && (
                  <div className="mt-auto pt-3.5">
                    <div className="pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => onOpenDiagram(SIMPLE_DIAGRAM)}
                        className="group w-full flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/80 hover:bg-white hover:border-emerald-400 hover:shadow-sm transition-all text-left cursor-pointer"
                      >
                        <div className="w-16 h-12 rounded-lg overflow-hidden border border-slate-200 bg-white shrink-0 shadow-2xs p-0.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={SIMPLE_DIAGRAM.src}
                            alt="Agent work cycle thumbnail"
                            className="w-full h-full object-cover object-top opacity-90 group-hover:opacity-100 transition-opacity"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                            <span>Details: Work cycle &amp; lifecycle</span>
                            <Maximize2 className="w-3 h-3 text-slate-400 group-hover:text-emerald-600 shrink-0" />
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            Startup, Polling, Claimed, Model Running, Push &amp; Outcomes
                          </p>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Cell */}
              <div className="p-4 sm:px-6 sm:py-4 border-t md:border-t-0 border-slate-100 min-w-0 flex flex-col">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
                  <Icon
                    className="w-3.5 h-3.5 text-indigo-600"
                    aria-hidden="true"
                  />
                  <span>{row.dimension}</span>
                </div>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  {row.coding}
                </p>

                {isWorkflowRow && (
                  <div className="mt-auto pt-3.5">
                    <div className="pt-3 border-t border-slate-100">
                      <div className="grid grid-cols-3 gap-2">
                      {CODING_WORKFLOW_DIAGRAMS.map((wf) => {
                        const WfIcon =
                          WORKFLOW_ICON_MAP[wf.id as CodingWorkflowId];
                        return (
                          <button
                            key={wf.id}
                            type="button"
                            onClick={() => onOpenDiagram(wf)}
                            className="group flex flex-col rounded-xl border border-slate-200 bg-slate-50/80 hover:bg-white hover:border-indigo-400 hover:shadow-sm transition-all text-left overflow-hidden cursor-pointer"
                          >
                            <div className="h-14 w-full bg-white border-b border-slate-200/80 p-1 overflow-hidden relative">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={wf.src}
                                alt={`${wf.shortLabel} workflow thumbnail`}
                                className="w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity"
                              />
                              <span className="absolute top-1 right-1 p-0.5 rounded bg-white/90 border border-slate-200 text-slate-400 group-hover:text-indigo-600">
                                <Maximize2 className="w-2.5 h-2.5" />
                              </span>
                            </div>
                            <div className="px-2 py-1.5 min-w-0">
                              <div className="flex items-center gap-1 font-mono text-[11px] font-bold text-slate-900 group-hover:text-indigo-700 truncate">
                                <WfIcon
                                  className="w-3 h-3 text-indigo-500 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{wf.shortLabel}</span>
                              </div>
                              <div className="font-mono text-[9px] text-slate-500 truncate">
                                {wf.triggerLabel}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </SplitSheetShell>
  );
}

/* ============================================================================
   VARIANT B3 — Bottom Diagrams Gallery (1 Fixed Cycle vs 3 Composable Graphs)
   Text comparison rows come first for fast scanning, followed by a dedicated
   side-by-side visual gallery contrasting 1 fixed lifecycle (left) against
   all 3 composable route graphs (triage, implement, merge) visible together.
   ============================================================================ */
export function VariantB3({
  onOpenDiagram,
}: {
  onOpenDiagram: (d: DiagramDescriptor) => void;
}) {
  const [showConfig, setShowConfig] = useState(false);

  return (
    <SplitSheetShell
      showConfig={showConfig}
      onToggleConfig={() => setShowConfig((v) => !v)}
    >
      {/* Synchronized Comparison Rows */}
      <div className="divide-y divide-slate-100">
        {COMPARISON_ROWS.map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.id}
              className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-slate-200/80 hover:bg-slate-50/70 transition-colors"
            >
              <div className="p-4 sm:px-6 sm:py-4 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 mb-1.5">
                  <Icon
                    className="w-3.5 h-3.5 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span>{row.dimension}</span>
                </div>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  {row.simple}
                </p>
              </div>

              <div className="p-4 sm:px-6 sm:py-4 border-t md:border-t-0 border-slate-100 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
                  <Icon
                    className="w-3.5 h-3.5 text-indigo-600"
                    aria-hidden="true"
                  />
                  <span>{row.dimension}</span>
                </div>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  {row.coding}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Visual Diagrams Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-slate-200 border-t border-slate-200 bg-blueprint-panel/70">
        {/* Left: 1 Fixed Work Cycle */}
        <div className="p-4 sm:p-6 flex flex-col gap-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700">
              Lifecycle Diagram · 1 Fixed Cycle
            </span>
            <span className="text-[10px] font-mono text-slate-500">
              Click to zoom
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpenDiagram(SIMPLE_DIAGRAM)}
            className="group relative flex-1 flex flex-col rounded-xl border border-slate-200 hover:border-emerald-400 bg-white overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer text-left"
          >
            <div className="h-44 sm:h-48 w-full p-2 bg-white overflow-hidden flex items-start justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={SIMPLE_DIAGRAM.src}
                alt={SIMPLE_DIAGRAM.title}
                className="w-full h-full object-contain object-top transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </div>
            <div className="px-3.5 py-2.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-mono text-xs font-bold text-slate-900 group-hover:text-emerald-700 truncate">
                  Agent work cycle &amp; lifecycle
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  Startup → Polling → Model Running → Push &amp; Outcomes
                </div>
              </div>
              <Maximize2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0" />
            </div>
          </button>
        </div>

        {/* Right: 3 Composable Route Diagrams Visible Together */}
        <div className="p-4 sm:p-6 border-t md:border-t-0 border-slate-200 flex flex-col gap-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700">
              Route Diagrams · 3 Composable Workflows
            </span>
            <span className="text-[10px] font-mono text-slate-500">
              agent-workflows (v4)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
            {CODING_WORKFLOW_DIAGRAMS.map((wf) => {
              const WfIcon = WORKFLOW_ICON_MAP[wf.id as CodingWorkflowId];
              return (
                <button
                  key={wf.id}
                  type="button"
                  onClick={() => onOpenDiagram(wf)}
                  className="group flex flex-col rounded-xl border border-slate-200 hover:border-indigo-400 bg-white overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer text-left"
                >
                  <div className="h-32 sm:h-36 w-full p-2 bg-white overflow-hidden flex items-center justify-center relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={wf.src}
                      alt={wf.title}
                      className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                    <span className="absolute top-1.5 right-1.5 p-1 rounded-md bg-white/90 border border-slate-200 text-slate-400 group-hover:text-indigo-600 shadow-2xs">
                      <Maximize2 className="w-3 h-3" />
                    </span>
                  </div>
                  <div className="px-2.5 py-2 border-t border-slate-100 bg-slate-50/70 mt-auto">
                    <div className="flex items-center gap-1 font-mono text-xs font-bold text-slate-900 group-hover:text-indigo-700">
                      <WfIcon
                        className="w-3.5 h-3.5 text-indigo-600 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{wf.shortLabel}</span>
                    </div>
                    <div className="font-mono text-[10px] text-indigo-700/80 mt-0.5 truncate">
                      {wf.triggerLabel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </SplitSheetShell>
  );
}

function AgentsPrototypeInner() {
  const searchParams = useSearchParams();
  const variant = normalizeVariant(searchParams.get("variant"));
  const [activeDiagram, setActiveDiagram] = useState<DiagramDescriptor | null>(
    null,
  );

  const handleOpenDiagram = useCallback((d: DiagramDescriptor) => {
    setActiveDiagram(d);
  }, []);

  const stateSummary =
    variant === "B1"
      ? "Top visual diagrams band (tabbed routes)"
      : variant === "B2"
        ? "Compact thumbnails inline in Workflow Model row"
        : "Bottom gallery (1 fixed cycle vs 3 graphs)";

  return (
    <>
      {variant === "B1" && <VariantB1 onOpenDiagram={handleOpenDiagram} />}
      {variant === "B2" && <VariantB2 onOpenDiagram={handleOpenDiagram} />}
      {variant === "B3" && <VariantB3 onOpenDiagram={handleOpenDiagram} />}

      <DiagramLightbox
        diagram={activeDiagram}
        onSelectDiagram={setActiveDiagram}
        onClose={() => setActiveDiagram(null)}
      />

      <PrototypeSwitcher
        variants={VARIANTS}
        current={variant}
        stateSummary={stateSummary}
        jumpHref="#agents"
      />
    </>
  );
}

export function AgentsPrototype() {
  return (
    <Suspense fallback={<VariantB1 onOpenDiagram={() => {}} />}>
      <AgentsPrototypeInner />
    </Suspense>
  );
}
