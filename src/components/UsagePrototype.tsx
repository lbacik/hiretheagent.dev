"use client";

// PROTOTYPE PLAN: Three variants merging "Quick start" and "Observe & command your agent fleet" into a two-tab Usage section (no visible "Usage" title, "Quick start" default), switchable via ?variant=A|B|C on the existing / route.

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Layers,
  Terminal,
  Wand2,
  Zap,
} from "lucide-react";
import {
  AGENT_FORGE_URL,
  QUICK_START_STEP_TITLES,
  QuickStartSteps,
} from "./QuickStart";
import {
  DASHBOARD_COMPOSE_STEP_TITLES,
  DASHBOARD_REPO_URL,
  DASHBOARD_SKILL_STEP_TITLES,
  DashboardCarousel,
  DashboardDeploySection,
} from "./AgentDashboardSection";
import {
  PrototypeSwitcher,
  type PrototypeVariantMeta,
} from "./PrototypeSwitcher";

export type UsageTab = "quickstart" | "dashboard";

export const USAGE_PROTOTYPE_VARIANTS: readonly PrototypeVariantMeta[] = [
  { key: "A", name: "Workbench Folder Deck" },
  { key: "B", name: "Frameless Blueprint Pill" },
  { key: "C", name: "Split Cards + Outline Rail" },
] as const;

function GithubIcon({
  className = "w-4 h-4 fill-current",
}: {
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

interface VariantProps {
  activeTab: UsageTab;
  onTabChange: (tab: UsageTab) => void;
  onJumpToDashboard: () => void;
  onJumpToQuickStart: () => void;
}

function useTwoTabKeyboard(
  onTabChange: (tab: UsageTab) => void,
  qsRef: React.RefObject<HTMLButtonElement | null>,
  dashRef: React.RefObject<HTMLButtonElement | null>,
) {
  return useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (
        e.key !== "ArrowLeft" &&
        e.key !== "ArrowRight" &&
        e.key !== "Home" &&
        e.key !== "End"
      ) {
        return;
      }
      e.preventDefault();
      const targetTab: UsageTab =
        e.key === "Home"
          ? "quickstart"
          : e.key === "End"
            ? "dashboard"
            : document.activeElement === qsRef.current
              ? "dashboard"
              : "quickstart";

      onTabChange(targetTab);
      const nextBtn =
        targetTab === "quickstart" ? qsRef.current : dashRef.current;
      nextBtn?.focus();
      nextBtn?.scrollIntoView({ block: "nearest", inline: "nearest" });
    },
    [dashRef, onTabChange, qsRef],
  );
}

// ============================================================================
// VARIANT A: Workbench Folder Deck
// Connected folder-style tabs form the top edge of a single unified workbench
// card, replacing separate section H2s with a compact contextual repo toolbar.
// ============================================================================
export function VariantA({
  activeTab,
  onTabChange,
  onJumpToDashboard,
}: VariantProps) {
  const qsRef = useRef<HTMLButtonElement>(null);
  const dashRef = useRef<HTMLButtonElement>(null);
  const handleKeyDown = useTwoTabKeyboard(onTabChange, qsRef, dashRef);

  return (
    <div>
      {/* Connected Folder Tablist */}
      <div
        role="tablist"
        aria-label="Quick start and Fleet Dashboard"
        onKeyDown={handleKeyDown}
        className="flex items-stretch gap-1.5 overflow-x-auto flex-nowrap px-1 sm:px-2 -mb-px relative z-10"
      >
        <button
          ref={qsRef}
          type="button"
          role="tab"
          id="va-tab-quickstart"
          aria-selected={activeTab === "quickstart"}
          tabIndex={activeTab === "quickstart" ? 0 : -1}
          onClick={() => onTabChange("quickstart")}
          className="relative flex-none inline-flex items-center gap-2.5 px-5 sm:px-6 py-3.5 rounded-t-2xl border border-slate-200/90 font-display text-sm sm:text-base font-bold transition-colors cursor-pointer bg-slate-100/85 text-slate-600 hover:text-slate-900 hover:bg-white/70 aria-selected:bg-white aria-selected:text-slate-950 aria-selected:border-b-white aria-selected:after:content-[''] aria-selected:after:absolute aria-selected:after:inset-x-0 aria-selected:after:top-0 aria-selected:after:rounded-t-2xl aria-selected:after:border-t-3 aria-selected:after:border-blue-600"
        >
          <Zap
            className="w-4 h-4 text-blue-600 shrink-0"
            aria-hidden="true"
          />
          <span>Quick start</span>
        </button>

        <button
          ref={dashRef}
          type="button"
          role="tab"
          id="va-tab-dashboard"
          aria-selected={activeTab === "dashboard"}
          tabIndex={activeTab === "dashboard" ? 0 : -1}
          onClick={() => onTabChange("dashboard")}
          className="relative flex-none inline-flex items-center gap-2.5 px-5 sm:px-6 py-3.5 rounded-t-2xl border border-slate-200/90 font-display text-sm sm:text-base font-bold transition-colors cursor-pointer bg-slate-100/85 text-slate-600 hover:text-slate-900 hover:bg-white/70 aria-selected:bg-white aria-selected:text-slate-950 aria-selected:border-b-white aria-selected:after:content-[''] aria-selected:after:absolute aria-selected:after:inset-x-0 aria-selected:after:top-0 aria-selected:after:rounded-t-2xl aria-selected:after:border-t-3 aria-selected:after:border-blue-600"
        >
          <Activity
            className="w-4 h-4 text-blue-600 shrink-0"
            aria-hidden="true"
          />
          <span>Observe &amp; command your agent fleet</span>
          <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white font-mono text-[10px] font-bold uppercase tracking-wider">
            Beta
          </span>
        </button>
      </div>

      {/* Unified Workbench Card Body */}
      <div className="rounded-3xl rounded-tl-2xl border border-slate-200/90 bg-white/95 shadow-soft overflow-hidden">
        {/* Panel 1: Quick start */}
        <div
          role="tabpanel"
          aria-labelledby="va-tab-quickstart"
          hidden={activeTab !== "quickstart"}
        >
          <div>
            <div className="bg-slate-50/90 border-b border-slate-200/80 px-6 sm:px-10 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                From zero to a running, controllable agent instance — or a
                multi-Worker Pool — in six steps.
              </p>
              <Link
                href={AGENT_FORGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-blue-500 text-slate-900 hover:text-blue-600 font-mono text-xs font-bold shadow-2xs transition-all self-start sm:self-auto shrink-0"
              >
                <GithubIcon className="w-3.5 h-3.5 fill-current" />
                <span>lbacik/agent-forge</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <div className="p-6 sm:p-10">
              <QuickStartSteps onOpenDashboard={onJumpToDashboard} />
            </div>
          </div>
        </div>

        {/* Panel 2: Observe & command your agent fleet */}
        <div
          role="tabpanel"
          aria-labelledby="va-tab-dashboard"
          hidden={activeTab !== "dashboard"}
        >
          <div>
            <div className="bg-slate-50/90 border-b border-slate-200/80 px-6 sm:px-10 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Live container discovery, USD cost analytics, attempt telemetry
                &amp; 2-step Control Console across Docker contexts.
              </p>
              <Link
                href={DASHBOARD_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-blue-500 text-slate-900 hover:text-blue-600 font-mono text-xs font-bold shadow-2xs transition-all self-start sm:self-auto shrink-0"
              >
                <GithubIcon className="w-3.5 h-3.5 fill-current" />
                <span>lbacik/agent-dashboard</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <div className="p-6 sm:p-10">
              <DashboardCarousel isActive={activeTab === "dashboard"} />
              <DashboardDeploySection idPrefix="va-dashboard" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// VARIANT B: Frameless Blueprint Pill
// Centered floating segmented pill directly on the open blueprint dot-grid
// canvas, preserving each view's bold editorial H2 header and airy flow.
// ============================================================================
export function VariantB({
  activeTab,
  onTabChange,
  onJumpToDashboard,
}: VariantProps) {
  const qsRef = useRef<HTMLButtonElement>(null);
  const dashRef = useRef<HTMLButtonElement>(null);
  const handleKeyDown = useTwoTabKeyboard(onTabChange, qsRef, dashRef);

  return (
    <div>
      {/* Centered Floating Pill Switcher */}
      <div className="flex justify-center mb-10 sm:mb-12">
        <div
          role="tablist"
          aria-label="Quick start and Fleet Dashboard"
          onKeyDown={handleKeyDown}
          className="inline-flex max-w-full overflow-x-auto flex-nowrap rounded-2xl bg-slate-200/75 p-1.5 border border-slate-300/80 shadow-xs"
        >
          <button
            ref={qsRef}
            type="button"
            role="tab"
            id="vb-tab-quickstart"
            aria-selected={activeTab === "quickstart"}
            tabIndex={activeTab === "quickstart" ? 0 : -1}
            onClick={() => onTabChange("quickstart")}
            className="relative flex-none inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-mono text-xs sm:text-sm font-bold transition-all cursor-pointer text-slate-600 hover:text-slate-950 aria-selected:bg-white aria-selected:text-slate-950 aria-selected:shadow-xs aria-selected:after:content-[''] aria-selected:after:absolute aria-selected:after:inset-x-3 aria-selected:after:bottom-1 aria-selected:after:border-b-2 aria-selected:after:border-blue-600"
          >
            <Zap
              className="w-3.5 h-3.5 text-blue-600 shrink-0"
              aria-hidden="true"
            />
            <span>Quick start</span>
          </button>

          <button
            ref={dashRef}
            type="button"
            role="tab"
            id="vb-tab-dashboard"
            aria-selected={activeTab === "dashboard"}
            tabIndex={activeTab === "dashboard" ? 0 : -1}
            onClick={() => onTabChange("dashboard")}
            className="relative flex-none inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-mono text-xs sm:text-sm font-bold transition-all cursor-pointer text-slate-600 hover:text-slate-950 aria-selected:bg-white aria-selected:text-slate-950 aria-selected:shadow-xs aria-selected:after:content-[''] aria-selected:after:absolute aria-selected:after:inset-x-3 aria-selected:after:bottom-1 aria-selected:after:border-b-2 aria-selected:after:border-blue-600"
          >
            <Activity
              className="w-3.5 h-3.5 text-blue-600 shrink-0"
              aria-hidden="true"
            />
            <span>Observe &amp; command your agent fleet</span>
            <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200 text-[10px] font-bold uppercase">
              Beta
            </span>
          </button>
        </div>
      </div>

      {/* Panel 1: Open Blueprint Quick Start */}
      <div
        role="tabpanel"
        aria-labelledby="vb-tab-quickstart"
        hidden={activeTab !== "quickstart"}
      >
        <div>
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-4xl font-extrabold font-display tracking-tight text-slate-950">
              Quick start
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              From zero to a running, controllable agent instance — or a
              multi-Worker Pool — in six steps with{" "}
              <a
                href={AGENT_FORGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline font-mono inline-flex items-center gap-1"
              >
                agent-forge <ExternalLink className="w-3.5 h-3.5" />
              </a>
              .
            </p>
          </div>

          <QuickStartSteps onOpenDashboard={onJumpToDashboard} />
        </div>
      </div>

      {/* Panel 2: Open Blueprint Dashboard Showcase */}
      <div
        role="tabpanel"
        aria-labelledby="vb-tab-dashboard"
        hidden={activeTab !== "dashboard"}
      >
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-mono font-bold mb-3 shadow-sm">
                <Activity className="w-3.5 h-3.5" />
                <span>NEW IN BETA • AGENT DASHBOARD</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold font-display tracking-tight text-slate-950">
                Observe &amp; command your agent fleet
              </h2>
            </div>
            <Link
              href={DASHBOARD_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-blue-500 text-slate-900 hover:text-blue-600 font-mono text-xs font-bold shadow-xs transition-all self-start md:self-auto"
            >
              <GithubIcon className="w-4 h-4 fill-current" />
              <span>lbacik/agent-dashboard</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <DashboardCarousel isActive={activeTab === "dashboard"} />
          <DashboardDeploySection idPrefix="vb-dashboard" />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// VARIANT C: Folder-Deck Split Tabs + Blueprint Body + Sticky Outline Rail
// Large 50/50 tabs styled as connected folder tabs (like A, sized like C),
// seamless blueprint-tinted body matching the page background, and nested 1..3
// jump links under both deploy-dashboard and Docker Compose in Tab 02.
// ============================================================================
export function VariantC({
  activeTab,
  onTabChange,
  onJumpToDashboard,
  onJumpToQuickStart,
}: VariantProps) {
  const qsRef = useRef<HTMLButtonElement>(null);
  const dashRef = useRef<HTMLButtonElement>(null);
  const handleKeyDown = useTwoTabKeyboard(onTabChange, qsRef, dashRef);
  const [deployMode, setDeployMode] = useState<"skill" | "details">("skill");
  const pendingScrollIdRef = useRef<string | null>(null);

  useEffect(() => {
    const targetId = pendingScrollIdRef.current;
    if (!targetId) return;
    pendingScrollIdRef.current = null;
    document
      .getElementById(targetId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [deployMode]);

  const jumpToDeployTarget = (
    mode: "skill" | "details",
    targetId: string,
  ) => {
    if (deployMode === mode) {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      pendingScrollIdRef.current = targetId;
      setDeployMode(mode);
    }
  };

  return (
    <div>
      {/* 50/50 Connected Folder-Style Tabs (size of C, folder mechanics of A) */}
      <div
        role="tablist"
        aria-label="Quick start and Fleet Dashboard"
        onKeyDown={handleKeyDown}
        className="grid grid-cols-2 gap-1.5 sm:gap-2.5 -mb-px relative z-10"
      >
        <button
          ref={qsRef}
          type="button"
          role="tab"
          id="vc-tab-quickstart"
          aria-selected={activeTab === "quickstart"}
          tabIndex={activeTab === "quickstart" ? 0 : -1}
          onClick={() => onTabChange("quickstart")}
          className={`group relative text-left rounded-t-2xl border border-slate-300/90 p-3.5 sm:p-6 transition-colors cursor-pointer ${
            activeTab === "quickstart"
              ? "bg-blueprint-panel text-slate-950 z-10"
              : "bg-slate-200/70 hover:bg-slate-200/95 text-slate-600 hover:text-slate-900"
          } aria-selected:border-b-[#f1f5fb] aria-selected:after:content-[''] aria-selected:after:absolute aria-selected:after:inset-x-0 aria-selected:after:top-0 aria-selected:after:rounded-t-2xl aria-selected:after:border-t-3 aria-selected:after:border-blue-600`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5 sm:mb-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] font-bold text-blue-700 uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">01 // Instance &amp; Pool Setup</span>
              <span className="sm:hidden">01 // Setup</span>
            </span>
            <span className="hidden sm:inline font-mono text-[11px] font-bold text-slate-500 group-aria-selected:text-blue-600">
              {activeTab === "quickstart" ? "Active" : "Switch →"}
            </span>
          </div>

          <div className="font-display text-base sm:text-2xl font-extrabold text-slate-950 tracking-tight leading-snug">
            Quick start
          </div>
          <p className="hidden sm:block mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
            Spin up a Dockerized Worker or multi-Worker Pool in 6 steps with{" "}
            <code className="font-mono text-xs bg-white/80 px-1 py-0.5 rounded border border-slate-300/80">
              agent-forge
            </code>{" "}
            and{" "}
            <code className="font-mono text-xs bg-white/80 px-1 py-0.5 rounded border border-slate-300/80">
              agentctl
            </code>
            .
          </p>

          <div className="mt-2.5 sm:mt-4 flex flex-wrap items-center gap-1.5 sm:gap-2 font-mono text-[10px] sm:text-[11px] text-slate-600">
            <span className="px-2 py-0.5 rounded-md bg-white/80 border border-slate-300/80">
              6 steps
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50/90 text-blue-700 border border-blue-200">
              <Layers className="w-3 h-3" /> Pool Scaling
            </span>
          </div>
        </button>

        <button
          ref={dashRef}
          type="button"
          role="tab"
          id="vc-tab-dashboard"
          aria-selected={activeTab === "dashboard"}
          tabIndex={activeTab === "dashboard" ? 0 : -1}
          onClick={() => onTabChange("dashboard")}
          className={`group relative text-left rounded-t-2xl border border-slate-300/90 p-3.5 sm:p-6 transition-colors cursor-pointer ${
            activeTab === "dashboard"
              ? "bg-blueprint-panel text-slate-950 z-10"
              : "bg-slate-200/70 hover:bg-slate-200/95 text-slate-600 hover:text-slate-900"
          } aria-selected:border-b-[#f1f5fb] aria-selected:after:content-[''] aria-selected:after:absolute aria-selected:after:inset-x-0 aria-selected:after:top-0 aria-selected:after:rounded-t-2xl aria-selected:after:border-t-3 aria-selected:after:border-blue-600`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5 sm:mb-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] font-bold text-blue-700 uppercase tracking-wider">
              <Activity className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">02 // Agent Dashboard</span>
              <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px]">
                BETA
              </span>
            </span>
            <span className="hidden sm:inline font-mono text-[11px] font-bold text-slate-500 group-aria-selected:text-blue-600">
              {activeTab === "dashboard" ? "Active" : "Switch →"}
            </span>
          </div>

          <div className="font-display text-base sm:text-2xl font-extrabold text-slate-950 tracking-tight leading-snug">
            Observe &amp; command your agent fleet
          </div>
          <p className="hidden sm:block mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
            Real-time container discovery, USD cost analytics, attempt telemetry,
            and a 2-step browser Control Console.
          </p>

          <div className="mt-2.5 sm:mt-4 flex flex-wrap items-center gap-1.5 sm:gap-2 font-mono text-[10px] sm:text-[11px] text-slate-600">
            <span className="px-2 py-0.5 rounded-md bg-white/80 border border-slate-300/80">
              4 live UI views
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50/90 text-amber-800 border border-amber-200">
              <Wand2 className="w-3 h-3 text-amber-600" /> deploy-dashboard
            </span>
          </div>
        </button>
      </div>

      {/* Connected Blueprint-Tinted Body (delicately shifted shade of main page background) */}
      <div className="rounded-b-3xl rounded-t-none border border-slate-300/90 bg-blueprint-panel shadow-soft">
        {/* Panel 1: Sidebar Outline + Quick Start Stage */}
        <div
          role="tabpanel"
          aria-labelledby="vc-tab-quickstart"
          hidden={activeTab !== "quickstart"}
        >
          <div className="p-5 sm:p-8 lg:p-10">
            <div className="grid gap-8 lg:grid-cols-[224px_1fr]">
              <aside className="lg:sticky lg:top-24 self-start space-y-4">
                <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 shadow-2xs">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Steps Outline
                  </div>
                  <nav aria-label="Quick start steps" className="space-y-1">
                    {QUICK_START_STEP_TITLES.map((s) => (
                      <a
                        key={s.number}
                        href={`#vc-qs-step-${s.number}`}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-mono text-slate-600 hover:text-blue-700 hover:bg-slate-100/80 transition-colors"
                      >
                        <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                          {s.number}
                        </span>
                        <span className="truncate">{s.shortTitle}</span>
                      </a>
                    ))}
                  </nav>
                </div>

                <Link
                  href={AGENT_FORGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/95 border border-slate-200/90 hover:border-blue-400 text-slate-800 hover:text-blue-600 font-mono text-xs font-bold shadow-2xs transition-colors"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <GithubIcon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">agent-forge</span>
                  </span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </Link>

                <button
                  type="button"
                  onClick={onJumpToDashboard}
                  className="w-full text-left rounded-xl bg-blue-50/95 hover:bg-blue-100/90 border border-blue-200 p-3 shadow-2xs transition-colors cursor-pointer group"
                >
                  <div className="font-mono text-[10px] font-bold uppercase text-blue-700">
                    Next Phase
                  </div>
                  <div className="mt-0.5 font-display text-xs font-bold text-slate-950 flex items-center justify-between gap-1">
                    <span>Observe &amp; command fleet</span>
                    <ArrowRight className="w-3.5 h-3.5 text-blue-600 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </div>
                </button>
              </aside>

              <div className="min-w-0">
                <QuickStartSteps
                  stepIdPrefix="vc-qs"
                  onOpenDashboard={onJumpToDashboard}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Panel 2: Sidebar Outline (with 1..3 sub-links) + Dashboard Stage */}
        <div
          role="tabpanel"
          aria-labelledby="vc-tab-dashboard"
          hidden={activeTab !== "dashboard"}
        >
          <div className="p-5 sm:p-8 lg:p-10">
            <div className="grid gap-8 lg:grid-cols-[224px_1fr]">
              <aside className="lg:sticky lg:top-24 self-start space-y-4">
                <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 shadow-2xs space-y-2.5">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Dashboard Guide
                  </div>

                  <a
                    href="#vc-dashboard-carousel"
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-mono font-semibold text-slate-700 hover:text-blue-700 hover:bg-slate-100/80 transition-colors"
                  >
                    <Activity className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>UI Tour (4 views)</span>
                  </a>

                  {/* Group 1: deploy-dashboard + Steps 1..3 */}
                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() =>
                        jumpToDeployTarget("skill", "vc-dashboard-deploy")
                      }
                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer text-left ${
                        deployMode === "skill"
                          ? "bg-amber-50/90 text-slate-950"
                          : "text-slate-700 hover:text-blue-700 hover:bg-slate-100/80"
                      }`}
                    >
                      <Wand2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">deploy-dashboard</span>
                    </button>
                    <div className="mt-1 ml-3.5 pl-2.5 border-l border-slate-200 space-y-0.5">
                      {DASHBOARD_SKILL_STEP_TITLES.map((s) => (
                        <button
                          key={s.number}
                          type="button"
                          onClick={() =>
                            jumpToDeployTarget(
                              "skill",
                              `vc-dashboard-skill-step-${s.number}`,
                            )
                          }
                          className="w-full flex items-center gap-1.5 px-1.5 py-1 rounded-md text-[11px] font-mono text-slate-600 hover:text-blue-700 hover:bg-slate-100/80 transition-colors cursor-pointer text-left"
                        >
                          <span className="w-3.5 h-3.5 rounded-full bg-blue-100 text-blue-700 font-bold text-[9px] flex items-center justify-center shrink-0">
                            {s.number}
                          </span>
                          <span className="truncate">{s.shortTitle}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Group 2: Docker Compose + Steps 1..3 */}
                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() =>
                        jumpToDeployTarget(
                          "details",
                          "vc-dashboard-compose-standalone",
                        )
                      }
                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer text-left ${
                        deployMode === "details"
                          ? "bg-blue-50/90 text-slate-950"
                          : "text-slate-700 hover:text-blue-700 hover:bg-slate-100/80"
                      }`}
                    >
                      <Terminal className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">Docker Compose</span>
                    </button>
                    <div className="mt-1 ml-3.5 pl-2.5 border-l border-slate-200 space-y-0.5">
                      {DASHBOARD_COMPOSE_STEP_TITLES.map((s) => (
                        <button
                          key={s.number}
                          type="button"
                          onClick={() =>
                            jumpToDeployTarget(
                              "details",
                              `vc-dashboard-compose-step-${s.number}`,
                            )
                          }
                          className="w-full flex items-center gap-1.5 px-1.5 py-1 rounded-md text-[11px] font-mono text-slate-600 hover:text-blue-700 hover:bg-slate-100/80 transition-colors cursor-pointer text-left"
                        >
                          <span className="w-3.5 h-3.5 rounded-full bg-blue-100 text-blue-700 font-bold text-[9px] flex items-center justify-center shrink-0">
                            {s.number}
                          </span>
                          <span className="truncate">{s.shortTitle}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <Link
                  href={DASHBOARD_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/95 border border-slate-200/90 hover:border-blue-400 text-slate-800 hover:text-blue-600 font-mono text-xs font-bold shadow-2xs transition-colors"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <GithubIcon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">agent-dashboard</span>
                  </span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </Link>

                <button
                  type="button"
                  onClick={onJumpToQuickStart}
                  className="w-full text-left rounded-xl bg-white/90 hover:bg-white border border-slate-200/90 p-3 shadow-2xs transition-colors cursor-pointer group"
                >
                  <div className="font-mono text-[10px] font-bold uppercase text-slate-500">
                    Need an instance?
                  </div>
                  <div className="mt-0.5 font-display text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <ArrowLeft className="w-3.5 h-3.5 text-slate-600 group-hover:-translate-x-0.5 transition-transform shrink-0" />
                    <span>Quick start</span>
                  </div>
                </button>
              </aside>

              <div className="min-w-0">
                <DashboardCarousel
                  id="vc-dashboard-carousel"
                  isActive={activeTab === "dashboard"}
                />
                <DashboardDeploySection
                  idPrefix="vc-dashboard"
                  activeMode={deployMode}
                  onModeChange={setDeployMode}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function UsagePrototypeInner() {
  const searchParams = useSearchParams();
  const rawVariant = searchParams.get("variant")?.toUpperCase();
  const variant: "A" | "B" | "C" =
    rawVariant === "A" || rawVariant === "B" ? rawVariant : "C";

  const [activeTab, setActiveTab] = useState<UsageTab>("quickstart");
  const sectionRef = useRef<HTMLElement>(null);

  const scrollToSection = useCallback(() => {
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const jumpToDashboard = useCallback(() => {
    setActiveTab("dashboard");
    scrollToSection();
  }, [scrollToSection]);

  const jumpToQuickStart = useCallback(() => {
    setActiveTab("quickstart");
    scrollToSection();
  }, [scrollToSection]);

  // Sync tab selection with #quick-start / #dashboard / #dashboard-deploy hashes
  // and clicks on existing header/LabDispatch anchor links.
  useEffect(() => {
    const syncFromHash = (hash: string) => {
      if (hash === "#dashboard" || hash === "#dashboard-deploy") {
        setActiveTab("dashboard");
      } else if (hash === "#quick-start") {
        setActiveTab("quickstart");
      }
    };

    syncFromHash(window.location.hash);

    const onHashChange = () => syncFromHash(window.location.hash);
    const onDocClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest?.("a[href]");
      const href = anchor?.getAttribute("href");
      if (href === "#dashboard" || href === "#dashboard-deploy") {
        setActiveTab("dashboard");
      } else if (href === "#quick-start") {
        setActiveTab("quickstart");
      }
    };

    window.addEventListener("hashchange", onHashChange);
    document.addEventListener("click", onDocClick);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      document.removeEventListener("click", onDocClick);
    };
  }, []);

  const sharedProps: VariantProps = {
    activeTab,
    onTabChange: setActiveTab,
    onJumpToDashboard: jumpToDashboard,
    onJumpToQuickStart: jumpToQuickStart,
  };

  const tabStateLabel =
    activeTab === "quickstart"
      ? "tab: Quick start (1/2)"
      : "tab: Observe & command (2/2)";

  return (
    <section
      ref={sectionRef}
      id="quick-start"
      className="mt-20 sm:mt-28 max-w-5xl mx-auto scroll-mt-36 text-left relative"
    >
      {/* Alias anchor so #dashboard links (e.g. LabDispatch) land on this combined section */}
      <span
        id="dashboard"
        aria-hidden="true"
        className="absolute top-0 left-0 scroll-mt-36 pointer-events-none"
      />

      {variant === "A" && <VariantA {...sharedProps} />}
      {variant === "B" && <VariantB {...sharedProps} />}
      {variant === "C" && <VariantC {...sharedProps} />}

      <PrototypeSwitcher
        variants={USAGE_PROTOTYPE_VARIANTS}
        current={variant}
        stateSummary={tabStateLabel}
      />
    </section>
  );
}

export function UsagePrototype() {
  return (
    <Suspense
      fallback={
        <section
          id="quick-start"
          className="mt-20 sm:mt-28 max-w-5xl mx-auto scroll-mt-36 text-left relative"
        >
          <span
            id="dashboard"
            aria-hidden="true"
            className="absolute top-0 left-0 scroll-mt-36 pointer-events-none"
          />
          <VariantC
            activeTab="quickstart"
            onTabChange={() => {}}
            onJumpToDashboard={() => {}}
            onJumpToQuickStart={() => {}}
          />
        </section>
      }
    >
      <UsagePrototypeInner />
    </Suspense>
  );
}
