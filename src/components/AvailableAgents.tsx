"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  ArrowUpRight,
  Blocks,
  Code2,
  Cpu,
  FileCode2,
  GitBranch,
  GitMerge,
  GitPullRequest,
  Link2,
  ListChecks,
  Maximize2,
  ShieldCheck,
  Terminal,
  Workflow,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

type CodingWorkflowId = "triage" | "implement" | "merge";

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
  defaultZoom: number;
}

const SIMPLE_AGENT = {
  repo: "simple-coding-agent",
  fullRepo: "lbacik/simple-coding-agent",
  url: "https://github.com/lbacik/simple-coding-agent",
  status: "Available",
  archetype: "Single-Process Runner",
  tagline: "Fastest path from a labeled GitHub issue to a verified PR.",
  tags: ["Single-Process", "Claude Agent SDK", "Auto-Rebase"],
  engine: {
    name: "Claude Agent SDK",
    url: "https://code.claude.com/docs/en/agent-sdk/overview",
    host: "code.claude.com",
    comparisonCopy:
      "Runs on Anthropic's single-process agent loop with native tool execution, session control, and PreToolUse safety hooks.",
  },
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
  workflowsUrl: "https://github.com/lbacik/agent-workflows/tree/main",
  status: "Beta",
  archetype: "Declarative Step-Workflow Worker",
  tagline:
    "Declarative YAML step graphs for triage, implementation, and merge recovery.",
  tags: [
    "YAML v4 Workflows",
    "LangChain",
    "4-Meter Ceilings",
    "Read-Only Rootfs",
  ],
  engine: {
    name: "LangChain",
    url: "https://www.langchain.com/",
    host: "langchain.com",
    comparisonCopy:
      "Drives provider-agnostic LLM calls, structured tool orchestration, and composable nodes inside declarative YAML v4 step graphs.",
  },
  configSnippet: `# workflow.yml (version: 4 · agent-workflows)
workflows:
  implement:
    input: { type: issue, label: ready-for-agent }
    limits: { cost-usd: 10, tokens: 2000000, tool-calls: 300, wall-clock-minutes: 45 }
    steps:
      implement: { agent: { instructions: [skill: implement] }, routes: { done: validate } }
      validate:  { operation: run-validation, routes: { passed: push, failed: implement } }`,
} as const;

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

const MIN_ZOOM = 100;
const MAX_ZOOM = 300;
const ZOOM_STEP = 25;

function clampZoom(val: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, val));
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
  const panStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });

  const activeDiagramId = diagram?.id ?? null;
  const activeDefaultZoom = diagram?.defaultZoom ?? 100;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeDiagramId) {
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
  }, [activeDiagramId]);

  const handleSelectInModal = useCallback(
    (wf: DiagramDescriptor) => {
      setZoom(wf.defaultZoom);
      onSelectDiagram(wf);
    },
    [onSelectDiagram],
  );

  // Sync zoom when opened with a new diagram via parent trigger.
  const prevDiagramIdRef = useRef<string | null>(null);
  if (prevDiagramIdRef.current !== activeDiagramId) {
    prevDiagramIdRef.current = activeDiagramId;
    if (activeDiagramId && zoom !== activeDefaultZoom) {
      setZoom(activeDefaultZoom);
    }
  }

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
                        onClick={() => handleSelectInModal(wf)}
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
                      z === MIN_ZOOM
                        ? Math.max(150, diagram.defaultZoom)
                        : MIN_ZOOM,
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

          {/* Route Legend Footer for coding-agent diagrams */}
          {isCodingAgent && (
            <div className="px-4 sm:px-5 py-2 bg-slate-950 border-t border-slate-800 text-[11px] font-mono text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1 shrink-0">
              <span>
                <strong className="text-slate-200">[[box]]</strong> agent step
              </span>
              <span>
                <strong className="text-slate-200">[box]</strong> runtime
                operation
              </span>
              <span>
                <strong className="text-slate-200">──▶</strong> own route
              </span>
              <span>
                <strong className="text-slate-200">┈▶</strong> default route
              </span>
              <span>
                <strong className="text-slate-200">━━▶</strong> inherit
                conversation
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

export function AvailableAgents() {
  const [showConfig, setShowConfig] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] =
    useState<CodingWorkflowId>("implement");
  const [activeDiagram, setActiveDiagram] = useState<DiagramDescriptor | null>(
    null,
  );
  const tabRefs = useRef<Partial<Record<CodingWorkflowId, HTMLButtonElement | null>>>(
    {},
  );

  // Sync selected workflow tab with #agents-workflow-{triage|implement|merge}
  // hash links from Delivery Workflow Stage 02 / Stage 04 companion panels.
  useEffect(() => {
    const parseWorkflowHash = (hash: string): CodingWorkflowId | null => {
      if (hash === "#agents-workflow-triage") return "triage";
      if (hash === "#agents-workflow-implement") return "implement";
      if (hash === "#agents-workflow-merge") return "merge";
      return null;
    };

    const syncFromHash = (hash: string) => {
      const wf = parseWorkflowHash(hash);
      if (wf) setSelectedWorkflow(wf);
    };

    syncFromHash(window.location.hash);

    const onHashChange = () => syncFromHash(window.location.hash);
    const onDocClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest?.("a[href]");
      const href = anchor?.getAttribute("href");
      if (!href) return;
      const wf = parseWorkflowHash(href);
      if (wf) setSelectedWorkflow(wf);
    };

    window.addEventListener("hashchange", onHashChange);
    document.addEventListener("click", onDocClick);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      document.removeEventListener("click", onDocClick);
    };
  }, []);

  const activeWorkflow =
    CODING_WORKFLOW_DIAGRAMS.find((w) => w.id === selectedWorkflow) ??
    CODING_WORKFLOW_DIAGRAMS[1];

  const handleWorkflowTabKeyDown = (
    e: ReactKeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    const ids: CodingWorkflowId[] = ["triage", "implement", "merge"];
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % ids.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + ids.length) % ids.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = ids.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextId = ids[nextIdx];
      setSelectedWorkflow(nextId);
      tabRefs.current[nextId]?.focus();
    }
  };

  return (
    <section
      id="agents"
      aria-labelledby="available-agents-heading"
      className="mt-14 sm:mt-20 max-w-5xl lg:max-w-6xl mx-auto scroll-mt-[var(--sticky-content-offset)] text-left"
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
                id="available-agents-heading"
                className="font-display font-bold text-sm sm:text-base text-slate-950 leading-tight"
              >
                Available Agents — Side-by-Side Comparison
              </h2>
              <p className="text-[11px] font-mono text-slate-600">
                Choose the fixed single-process runner or the declarative YAML
                step-workflow engine
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowConfig((v) => !v)}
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
            <article className="p-5 sm:p-6 md:pr-9 flex flex-col gap-3 min-w-0">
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
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed md:flex-1 md:flex md:items-center">
                {SIMPLE_AGENT.tagline}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SIMPLE_AGENT.tags.map((tag) =>
                  tag === SIMPLE_AGENT.engine.name ? (
                    <a
                      key={tag}
                      href={SIMPLE_AGENT.engine.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Built on ${SIMPLE_AGENT.engine.name} (${SIMPLE_AGENT.engine.host})`}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 hover:border-emerald-400 text-[10px] font-mono font-bold text-emerald-800 transition-colors shadow-2xs"
                    >
                      <Blocks className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>{tag}</span>
                      <ArrowUpRight
                        className="w-2.5 h-2.5"
                        aria-hidden="true"
                      />
                    </a>
                  ) : (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded bg-white/90 border border-slate-200 text-[10px] font-mono font-semibold text-slate-700"
                    >
                      {tag}
                    </span>
                  ),
                )}
              </div>
            </article>

            {/* Right Header: coding-agent */}
            <article className="p-5 sm:p-6 md:pl-9 border-t md:border-t-0 border-slate-200 flex flex-col gap-3 min-w-0">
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
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed md:flex-1 md:flex md:items-center">
                {CODING_AGENT.tagline}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CODING_AGENT.tags.map((tag) =>
                  tag === CODING_AGENT.engine.name ? (
                    <a
                      key={tag}
                      href={CODING_AGENT.engine.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Built on ${CODING_AGENT.engine.name} (${CODING_AGENT.engine.host})`}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 border border-indigo-300 hover:border-indigo-400 text-[10px] font-mono font-bold text-indigo-800 transition-colors shadow-2xs"
                    >
                      <Link2 className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>{tag}</span>
                      <ArrowUpRight
                        className="w-2.5 h-2.5"
                        aria-hidden="true"
                      />
                    </a>
                  ) : (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded bg-white/90 border border-slate-200 text-[10px] font-mono font-semibold text-slate-700"
                    >
                      {tag}
                    </span>
                  ),
                )}
              </div>
            </article>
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

          {/* Visual Diagrams Band */}
          <div className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-slate-200 border-b border-slate-200 bg-slate-50/60">
            {/* Left: simple-coding-agent Agent Work Cycle */}
            <div className="p-4 sm:p-5 flex flex-col gap-3 min-w-0">
              <div className="flex items-center justify-between gap-2 min-h-[28px]">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-emerald-800">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Agent work cycle</span>
                  <span className="text-slate-400 font-normal">
                    · fixed lifecycle
                  </span>
                </span>
                <code className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {SIMPLE_DIAGRAM.triggerLabel}
                </code>
              </div>

              <button
                type="button"
                onClick={() => setActiveDiagram(SIMPLE_DIAGRAM)}
                className="group relative md:flex-1 flex flex-col rounded-xl border border-slate-200 hover:border-emerald-400 bg-white overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer text-left"
              >
                <div className="relative h-44 sm:h-48 md:h-auto md:flex-1 md:min-h-48 w-full overflow-hidden bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={SIMPLE_DIAGRAM.src}
                    alt={SIMPLE_DIAGRAM.title}
                    className="absolute inset-0 w-full h-full p-2 object-contain object-top transition-transform duration-200 group-hover:scale-[1.02]"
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
                  onClick={() => setActiveDiagram(SIMPLE_DIAGRAM)}
                  className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-700 hover:text-emerald-900 shrink-0 cursor-pointer"
                >
                  <span>Zoom</span>
                  <Maximize2 className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Right: coding-agent Workflow Routes (triage / implement / merge) */}
            <div className="relative p-4 sm:p-5 border-t md:border-t-0 border-slate-200 flex flex-col gap-3 min-w-0">
              <span
                id="agents-workflow-triage"
                aria-hidden="true"
                className="absolute top-0 left-0 scroll-mt-[var(--sticky-content-offset)] pointer-events-none"
              />
              <span
                id="agents-workflow-implement"
                aria-hidden="true"
                className="absolute top-0 left-0 scroll-mt-[var(--sticky-content-offset)] pointer-events-none"
              />
              <span
                id="agents-workflow-merge"
                aria-hidden="true"
                className="absolute top-0 left-0 scroll-mt-[var(--sticky-content-offset)] pointer-events-none"
              />
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-mono font-bold text-indigo-800">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                    <span>Ready-to-use workflow config examples</span>
                  </span>
                  <a
                    href={CODING_AGENT.workflowsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono font-semibold text-indigo-700 hover:text-indigo-900 underline decoration-indigo-300 hover:decoration-indigo-600 underline-offset-2 shrink-0 transition-colors"
                  >
                    <GithubMark className="w-3 h-3 fill-current" />
                    <span>agent-workflows</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 min-h-[28px]">
                  <div
                    role="tablist"
                    aria-label="coding-agent workflow diagrams"
                    className="inline-flex items-center rounded-lg bg-white border border-slate-200 p-0.5 shadow-2xs"
                  >
                    {CODING_WORKFLOW_DIAGRAMS.map((wf, idx) => {
                      const wfId = wf.id as CodingWorkflowId;
                      const active = wfId === activeWorkflow.id;
                      const Icon = WORKFLOW_ICON_MAP[wfId];
                      return (
                        <button
                          key={wf.id}
                          ref={(el) => {
                            tabRefs.current[wfId] = el;
                          }}
                          id={`coding-workflow-tab-${wf.id}`}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-controls="coding-workflow-diagram-panel"
                          tabIndex={active ? 0 : -1}
                          onClick={() => setSelectedWorkflow(wfId)}
                          onKeyDown={(e) => handleWorkflowTabKeyDown(e, idx)}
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
              </div>

              <div
                id="coding-workflow-diagram-panel"
                role="tabpanel"
                aria-labelledby={`coding-workflow-tab-${activeWorkflow.id}`}
                className="flex flex-col gap-3"
              >
                <button
                  type="button"
                  onClick={() => setActiveDiagram(activeWorkflow)}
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
                    onClick={() => setActiveDiagram(activeWorkflow)}
                    className="inline-flex items-center gap-1 font-mono font-semibold text-indigo-700 hover:text-indigo-900 shrink-0 cursor-pointer"
                  >
                    <span>Zoom</span>
                    <Maximize2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Synchronized Comparison Rows */}
          <div className="divide-y divide-slate-100">
            {/* Built On / Runtime Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-slate-200/80 bg-gradient-to-r from-emerald-50/35 via-white to-indigo-50/35">
              <div className="p-4 sm:px-6 sm:py-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700">
                    <Blocks
                      className="w-3.5 h-3.5 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span>Built On / Runtime</span>
                  </div>
                  <a
                    href={SIMPLE_AGENT.engine.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-emerald-300 hover:border-emerald-500 text-[11px] font-mono font-bold text-emerald-800 hover:text-emerald-950 shadow-2xs transition-colors"
                  >
                    <span>{SIMPLE_AGENT.engine.name}</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  {SIMPLE_AGENT.engine.comparisonCopy}
                </p>
              </div>

              <div className="p-4 sm:px-6 sm:py-4 border-t md:border-t-0 border-slate-100 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700">
                    <Blocks
                      className="w-3.5 h-3.5 text-indigo-600"
                      aria-hidden="true"
                    />
                    <span>Built On / Runtime</span>
                  </div>
                  <a
                    href={CODING_AGENT.engine.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-indigo-300 hover:border-indigo-500 text-[11px] font-mono font-bold text-indigo-800 hover:text-indigo-950 shadow-2xs transition-colors"
                  >
                    <span>{CODING_AGENT.engine.name}</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  {CODING_AGENT.engine.comparisonCopy}
                </p>
              </div>
            </div>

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
                  href={CODING_AGENT.workflowsUrl}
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

      <DiagramLightbox
        diagram={activeDiagram}
        onSelectDiagram={setActiveDiagram}
        onClose={() => setActiveDiagram(null)}
      />
    </section>
  );
}
