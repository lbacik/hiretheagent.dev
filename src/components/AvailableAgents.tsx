"use client";

// PROTOTYPE (Sub-shape A): mounts three structurally different Available Agents
// variants on the existing `/` route, gated by `?variant=A|B|C` and a floating
// bottom switcher (`PrototypeSwitcher`). Once a variant wins, fold it in here
// and move `AvailableAgents.prototype.tsx` + `PrototypeSwitcher.tsx` to a
// throwaway branch.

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
import { ArrowUpRight, X, ZoomIn, ZoomOut } from "lucide-react";
import {
  AVAILABLE_AGENTS_VARIANTS,
  CODING_WORKFLOW_DIAGRAMS,
  VariantA,
  VariantB,
  VariantC,
  type AvailableAgentsVariantKey,
  type AvailableAgentsVariantProps,
  type CodingWorkflowId,
  type DiagramDescriptor,
} from "./AvailableAgents.prototype";
import { PrototypeSwitcher } from "./PrototypeSwitcher";

const MIN_ZOOM = 100;
const MAX_ZOOM = 300;
const ZOOM_STEP = 25;

function clampZoom(val: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, val));
}

function normalizeVariant(raw: string | null): AvailableAgentsVariantKey {
  const upper = raw?.trim().toUpperCase();
  if (upper === "B" || upper === "C") return upper;
  return "A";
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

function AvailableAgentsVariantHost(props: AvailableAgentsVariantProps) {
  const searchParams = useSearchParams();
  const variant = normalizeVariant(searchParams.get("variant"));

  return (
    <>
      {variant === "A" && <VariantA {...props} />}
      {variant === "B" && <VariantB {...props} />}
      {variant === "C" && <VariantC {...props} />}
      <PrototypeSwitcher
        variants={AVAILABLE_AGENTS_VARIANTS}
        current={variant}
        sectionLabel="Available Agents"
      />
    </>
  );
}

export function AvailableAgents() {
  const [showConfig, setShowConfig] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] =
    useState<CodingWorkflowId>("implement");
  const [activeDiagram, setActiveDiagram] = useState<DiagramDescriptor | null>(
    null,
  );
  const tabRefs = useRef<
    Partial<Record<CodingWorkflowId, HTMLButtonElement | null>>
  >({});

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

  const sharedProps: AvailableAgentsVariantProps = {
    showConfig,
    onToggleConfig: () => setShowConfig((v) => !v),
    activeWorkflow,
    onSelectWorkflow: setSelectedWorkflow,
    onInspectDiagram: setActiveDiagram,
    tabRefs,
    onWorkflowTabKeyDown: handleWorkflowTabKeyDown,
  };

  return (
    <section
      id="agents"
      aria-labelledby="available-agents-heading"
      className="mt-14 sm:mt-20 max-w-5xl lg:max-w-6xl mx-auto scroll-mt-[var(--sticky-content-offset)] text-left"
    >
      <Suspense
        fallback={
          <div
            aria-busy="true"
            className="min-h-[640px] rounded-3xl bg-blue-100/50 ring-1 ring-blue-200/70 p-2 sm:p-2.5"
          />
        }
      >
        <AvailableAgentsVariantHost {...sharedProps} />
      </Suspense>

      <DiagramLightbox
        diagram={activeDiagram}
        onSelectDiagram={setActiveDiagram}
        onClose={() => setActiveDiagram(null)}
      />
    </section>
  );
}
