"use client";

// THROWAWAY UI PROTOTYPE — NOT FOR PRODUCTION.
// Three structurally different variants of the compact "Toolbox" section
// (agent-forge, agent-dashboard, agent-orchestrator, agent-workflows),
// switchable via `?variant=A|B|C`, mounted directly below AvailableAgents on `/`.

import {
  Suspense,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  GitFork,
  Hammer,
  SlidersHorizontal,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import {
  PrototypeSwitcher,
  type PrototypeVariantMeta,
} from "./PrototypeSwitcher";

type ToolId =
  | "agent-forge"
  | "agent-dashboard"
  | "agent-orchestrator"
  | "agent-workflows";

interface ToolboxItem {
  id: ToolId;
  stageNum: string;
  stageLabel: string;
  repo: string;
  title: string;
  url: string;
  category: string;
  status: "Available" | "Active Dev" | "Catalog";
  shortLine: string;
  summary: string;
  highlights: readonly string[];
  worksWith: string;
  commandHint: string;
  sectionHref?: { href: string; label: string };
  icon: LucideIcon;
  accent: {
    iconBg: string;
    iconText: string;
    softBg: string;
    softBorder: string;
    text: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    dot: string;
    topBar: string;
    ring: string;
  };
}

const TOOLBOX_ITEMS: readonly ToolboxItem[] = [
  {
    id: "agent-forge",
    stageNum: "01",
    stageLabel: "Provision",
    repo: "agent-forge",
    title: "Agent Forge",
    url: "https://github.com/lbacik/agent-forge",
    category: "CLI & Skills",
    status: "Available",
    shortLine: "Scaffold & operate Docker agent pools",
    summary:
      "Skills and helper scripts to provision, scale, debug, and operate dedicated Docker agent instances — plus one-command dashboard deployment.",
    highlights: ["create-agent", "manage-pool", "operate-agent"],
    worksWith: "simple-coding-agent · coding-agent",
    commandHint: 'claude "/create-agent https://github.com/owner/repo"',
    sectionHref: { href: "#quick-start", label: "Quick start ↓" },
    icon: Hammer,
    accent: {
      iconBg: "bg-blue-600",
      iconText: "text-white",
      softBg: "bg-blue-50/75",
      softBorder: "border-blue-200",
      text: "text-blue-700",
      badgeBg: "bg-blue-50",
      badgeText: "text-blue-700",
      badgeBorder: "border-blue-200",
      dot: "bg-blue-600",
      topBar: "bg-blue-600",
      ring: "ring-blue-300",
    },
  },
  {
    id: "agent-dashboard",
    stageNum: "02",
    stageLabel: "Observe",
    repo: "agent-dashboard",
    title: "Agent Dashboard",
    url: "https://github.com/lbacik/agent-dashboard",
    category: "Web UI",
    status: "Available",
    shortLine: "Live fleet telemetry, costs & 2-step control",
    summary:
      "Self-hosted web UI that auto-discovers agent containers, tracks outcomes and USD spend, streams events, and sends 2-step control commands.",
    highlights: ["Fleet Overview", "Unit Cockpit", "2-Step Control"],
    worksWith: "via agentfleet contract",
    commandHint: "docker exec <unit> agentctl telemetry --json",
    sectionHref: { href: "#dashboard", label: "Dashboard ↓" },
    icon: Activity,
    accent: {
      iconBg: "bg-sky-600",
      iconText: "text-white",
      softBg: "bg-sky-50/75",
      softBorder: "border-sky-200",
      text: "text-sky-700",
      badgeBg: "bg-sky-50",
      badgeText: "text-sky-700",
      badgeBorder: "border-sky-200",
      dot: "bg-sky-600",
      topBar: "bg-sky-600",
      ring: "ring-sky-300",
    },
  },
  {
    id: "agent-orchestrator",
    stageNum: "03",
    stageLabel: "Schedule",
    repo: "agent-orchestrator",
    title: "Agent Orchestrator",
    url: "https://github.com/lbacik/agent-orchestrator",
    category: "Host Scheduler",
    status: "Active Dev",
    shortLine: "Cap & prioritize host worker pools",
    summary:
      "Single-host FastAPI + HTMX scheduler that keeps selected Docker workers within a host-wide Running limit using priority, preemption, and safe Drain.",
    highlights: ["Running Limit", "Priority", "Safe Drain"],
    worksWith: "via agent-operator-contract",
    commandHint: "running-limit=2 · drain-on-preempt=true",
    sectionHref: { href: "#roadmap", label: "Roadmap ↓" },
    icon: SlidersHorizontal,
    accent: {
      iconBg: "bg-violet-600",
      iconText: "text-white",
      softBg: "bg-violet-50/75",
      softBorder: "border-violet-200",
      text: "text-violet-700",
      badgeBg: "bg-amber-50",
      badgeText: "text-amber-800",
      badgeBorder: "border-amber-200",
      dot: "bg-amber-500",
      topBar: "bg-violet-600",
      ring: "ring-violet-300",
    },
  },
  {
    id: "agent-workflows",
    stageNum: "04",
    stageLabel: "Define",
    repo: "agent-workflows",
    title: "agent-workflows",
    url: "https://github.com/lbacik/agent-workflows",
    category: "YAML v4 Catalog",
    status: "Catalog",
    shortLine: "Ready-made triage, implement & merge graphs",
    summary:
      "Reusable version: 4 declarative YAML step-workflow definitions with validation fix-up loops, relays, and handoff routes for coding-agent.",
    highlights: ["triage-v4", "implement-v4", "merge-v4"],
    worksWith: "coding-agent only",
    commandHint: "workflow.yml (version: 4 · routes + ceilings)",
    sectionHref: { href: "#agents", label: "Inspect graphs ↑" },
    icon: GitFork,
    accent: {
      iconBg: "bg-emerald-600",
      iconText: "text-white",
      softBg: "bg-emerald-50/75",
      softBorder: "border-emerald-200",
      text: "text-emerald-700",
      badgeBg: "bg-emerald-50",
      badgeText: "text-emerald-800",
      badgeBorder: "border-emerald-200",
      dot: "bg-emerald-600",
      topBar: "bg-emerald-600",
      ring: "ring-emerald-300",
    },
  },
] as const;

const VARIANTS: readonly PrototypeVariantMeta[] = [
  { key: "A", name: "2x2 Schematic Bento" },
  { key: "B", name: "Interactive Workbench" },
  { key: "C", name: "4-Col Instrument Strip" },
] as const;

type VariantKey = "A" | "B" | "C";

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

/**
 * Bespoke compact vector schematic for each tool.
 * Scales cleanly for thumbnails (Variant A/C) and the larger preview stage (Variant B).
 */
function ToolSchematic({
  toolId,
  className = "w-full h-full block",
}: {
  toolId: ToolId;
  className?: string;
}) {
  if (toolId === "agent-forge") {
    return (
      <svg
        viewBox="0 0 220 96"
        className={className}
        role="img"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="10"
          width="88"
          height="76"
          rx="10"
          fill="#0f172a"
          stroke="#334155"
          strokeWidth="1.2"
        />
        <circle cx="16" cy="21" r="2.5" fill="#f87171" />
        <circle cx="24" cy="21" r="2.5" fill="#fbbf24" />
        <circle cx="32" cy="21" r="2.5" fill="#34d399" />
        <text
          x="13"
          y="40"
          fill="#60a5fa"
          fontSize="8.5"
          fontFamily="var(--font-mono), monospace"
          fontWeight="700"
        >
          $ /create-agent
        </text>
        <text
          x="13"
          y="54"
          fill="#94a3b8"
          fontSize="7.5"
          fontFamily="var(--font-mono), monospace"
        >
          + Dockerfile
        </text>
        <text
          x="13"
          y="66"
          fill="#94a3b8"
          fontSize="7.5"
          fontFamily="var(--font-mono), monospace"
        >
          + compose.yml
        </text>
        <text
          x="13"
          y="78"
          fill="#34d399"
          fontSize="7.5"
          fontFamily="var(--font-mono), monospace"
        >
          ✓ pool ready
        </text>

        {/* Connector fan-out */}
        <path
          d="M92 48 H114 M114 24 V72 M114 24 H130 M114 48 H130 M114 72 H130"
          fill="none"
          stroke="#3b82f6"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="114" cy="48" r="2.8" fill="#2563eb" />

        {/* 3 provisioned container blocks */}
        {[
          { y: 12, label: "worker-a", color: "#2563eb", bg: "#eff6ff" },
          { y: 36, label: "worker-b", color: "#2563eb", bg: "#eff6ff" },
          { y: 60, label: "dashboard", color: "#0284c7", bg: "#f0f9ff" },
        ].map((item) => (
          <g key={item.label}>
            <rect
              x="130"
              y={item.y}
              width="84"
              height="22"
              rx="6"
              fill={item.bg}
              stroke="#bfdbfe"
              strokeWidth="1.2"
            />
            <circle cx="141" cy={item.y + 11} r="3" fill={item.color} />
            <text
              x="149"
              y={item.y + 14}
              fill="#0f172a"
              fontSize="8.5"
              fontFamily="var(--font-mono), monospace"
              fontWeight="600"
            >
              {item.label}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  if (toolId === "agent-dashboard") {
    return (
      <svg
        viewBox="0 0 220 96"
        className={className}
        role="img"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="6"
          width="212"
          height="84"
          rx="10"
          fill="#ffffff"
          stroke="#bae6fd"
          strokeWidth="1.4"
        />
        {/* Mini HUD header */}
        <rect x="4" y="6" width="212" height="18" rx="10" fill="#f0f9ff" />
        <rect x="4" y="16" width="212" height="8" fill="#f0f9ff" />
        <circle cx="16" cy="15" r="2.6" fill="#0ea5e9" />
        <text
          x="24"
          y="18"
          fill="#0369a1"
          fontSize="8"
          fontFamily="var(--font-mono), monospace"
          fontWeight="700"
        >
          FLEET TELEMETRY
        </text>
        <rect x="166" y="10" width="42" height="10" rx="5" fill="#dcfce7" />
        <text
          x="187"
          y="17.5"
          textAnchor="middle"
          fill="#15803d"
          fontSize="6.8"
          fontFamily="var(--font-mono), monospace"
          fontWeight="700"
        >
          4 ONLINE
        </text>

        {/* Left: Mini cost/outcome bar chart */}
        <rect
          x="12"
          y="31"
          width="110"
          height="51"
          rx="6"
          fill="#f8fafc"
          stroke="#e2e8f0"
        />
        {[
          { x: 22, h: 18, fill: "#38bdf8" },
          { x: 36, h: 28, fill: "#0284c7" },
          { x: 50, h: 22, fill: "#38bdf8" },
          { x: 64, h: 34, fill: "#0ea5e9" },
          { x: 78, h: 25, fill: "#0284c7" },
          { x: 92, h: 31, fill: "#10b981" },
          { x: 106, h: 20, fill: "#0ea5e9" },
        ].map((bar) => (
          <rect
            key={bar.x}
            x={bar.x}
            y={75 - bar.h}
            width="8"
            height={bar.h}
            rx="2"
            fill={bar.fill}
          />
        ))}
        <path
          d="M20 55 L38 45 L56 49 L74 37 L96 42 L114 35"
          fill="none"
          stroke="#0f172a"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="2 2"
        />

        {/* Right: 2-step control buttons + unit pills */}
        <rect
          x="130"
          y="31"
          width="78"
          height="23"
          rx="6"
          fill="#f0f9ff"
          stroke="#bae6fd"
        />
        <text
          x="138"
          y="41"
          fill="#0369a1"
          fontSize="7"
          fontFamily="var(--font-mono), monospace"
          fontWeight="700"
        >
          UNIT COCKPIT
        </text>
        <text
          x="138"
          y="50"
          fill="#475569"
          fontSize="6.8"
          fontFamily="var(--font-mono), monospace"
        >
          $1.42 · 18 turns
        </text>

        <rect x="130" y="60" width="36" height="22" rx="6" fill="#0f172a" />
        <text
          x="148"
          y="74"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="7.2"
          fontFamily="var(--font-mono), monospace"
          fontWeight="700"
        >
          STOP
        </text>
        <rect
          x="171"
          y="60"
          width="37"
          height="22"
          rx="6"
          fill="#e0f2fe"
          stroke="#7dd3fc"
        />
        <text
          x="189.5"
          y="74"
          textAnchor="middle"
          fill="#0369a1"
          fontSize="7.2"
          fontFamily="var(--font-mono), monospace"
          fontWeight="700"
        >
          DRAIN
        </text>
      </svg>
    );
  }

  if (toolId === "agent-orchestrator") {
    return (
      <svg
        viewBox="0 0 220 96"
        className={className}
        role="img"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="6"
          width="212"
          height="84"
          rx="10"
          fill="#ffffff"
          stroke="#ddd6fe"
          strokeWidth="1.4"
        />
        {/* Running limit header meter */}
        <text
          x="14"
          y="22"
          fill="#5b21b6"
          fontSize="8"
          fontFamily="var(--font-mono), monospace"
          fontWeight="700"
        >
          RUNNING LIMIT: 2 / 2
        </text>
        <rect x="136" y="14" width="70" height="10" rx="5" fill="#ede9fe" />
        <rect x="136" y="14" width="46" height="10" rx="5" fill="#7c3aed" />

        {/* Active Slots */}
        <rect
          x="14"
          y="32"
          width="92"
          height="24"
          rx="6"
          fill="#f5f3ff"
          stroke="#c4b5fd"
        />
        <circle cx="24" cy="44" r="3.2" fill="#10b981" />
        <text
          x="32"
          y="42"
          fill="#0f172a"
          fontSize="7.8"
          fontFamily="var(--font-mono), monospace"
          fontWeight="700"
        >
          slot #1 · P1
        </text>
        <text
          x="32"
          y="51"
          fill="#6d28d9"
          fontSize="6.8"
          fontFamily="var(--font-mono), monospace"
        >
          RUNNING
        </text>

        <rect
          x="114"
          y="32"
          width="92"
          height="24"
          rx="6"
          fill="#f5f3ff"
          stroke="#c4b5fd"
        />
        <circle cx="124" cy="44" r="3.2" fill="#10b981" />
        <text
          x="132"
          y="42"
          fill="#0f172a"
          fontSize="7.8"
          fontFamily="var(--font-mono), monospace"
          fontWeight="700"
        >
          slot #2 · P2
        </text>
        <text
          x="132"
          y="51"
          fill="#6d28d9"
          fontSize="6.8"
          fontFamily="var(--font-mono), monospace"
        >
          RUNNING
        </text>

        {/* Queued / Draining lane */}
        <rect
          x="14"
          y="63"
          width="92"
          height="20"
          rx="6"
          fill="#fffbeb"
          stroke="#fcd34d"
          strokeDasharray="3 2"
        />
        <circle cx="24" cy="73" r="2.8" fill="#f59e0b" />
        <text
          x="32"
          y="76"
          fill="#92400e"
          fontSize="7.4"
          fontFamily="var(--font-mono), monospace"
          fontWeight="600"
        >
          worker-c · DRAIN
        </text>

        <rect
          x="114"
          y="63"
          width="92"
          height="20"
          rx="6"
          fill="#f8fafc"
          stroke="#cbd5e1"
        />
        <circle cx="124" cy="73" r="2.8" fill="#94a3b8" />
        <text
          x="132"
          y="76"
          fill="#475569"
          fontSize="7.4"
          fontFamily="var(--font-mono), monospace"
          fontWeight="600"
        >
          worker-d · QUEUED
        </text>
      </svg>
    );
  }

  // agent-workflows
  return (
    <svg
      viewBox="0 0 220 96"
      className={className}
      role="img"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="6"
        width="212"
        height="84"
        rx="10"
        fill="#f0fdf4"
        fillOpacity="0.65"
        stroke="#86efac"
        strokeWidth="1.4"
      />
      <text
        x="14"
        y="20"
        fill="#15803d"
        fontSize="7.5"
        fontFamily="var(--font-mono), monospace"
        fontWeight="700"
      >
        YAML v4 STEP ROUTES
      </text>

      {/* Node 1: triage */}
      <rect
        x="12"
        y="34"
        width="48"
        height="24"
        rx="6"
        fill="#ffffff"
        stroke="#4ade80"
        strokeWidth="1.3"
      />
      <text
        x="36"
        y="49"
        textAnchor="middle"
        fill="#0f172a"
        fontSize="7.8"
        fontFamily="var(--font-mono), monospace"
        fontWeight="700"
      >
        triage
      </text>

      {/* Arrow 1 -> 2 */}
      <path
        d="M60 46 H77"
        stroke="#16a34a"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M73 42.5 L78 46 L73 49.5"
        fill="none"
        stroke="#16a34a"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Node 2: implement */}
      <rect
        x="80"
        y="34"
        width="58"
        height="24"
        rx="6"
        fill="#16a34a"
        stroke="#15803d"
        strokeWidth="1.2"
      />
      <text
        x="109"
        y="49"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="7.8"
        fontFamily="var(--font-mono), monospace"
        fontWeight="700"
      >
        implement
      </text>

      {/* Fix-up loop under implement */}
      <path
        d="M124 58 C124 76, 94 76, 94 59"
        fill="none"
        stroke="#059669"
        strokeWidth="1.5"
        strokeDasharray="3 2"
      />
      <path
        d="M91 63 L94 58.5 L97 63"
        fill="none"
        stroke="#059669"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="109"
        y="83"
        textAnchor="middle"
        fill="#047857"
        fontSize="6.8"
        fontFamily="var(--font-mono), monospace"
        fontWeight="600"
      >
        validate loop
      </text>

      {/* Arrow 2 -> 3 */}
      <path
        d="M138 46 H155"
        stroke="#16a34a"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M151 42.5 L156 46 L151 49.5"
        fill="none"
        stroke="#16a34a"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Node 3: merge */}
      <rect
        x="158"
        y="34"
        width="48"
        height="24"
        rx="6"
        fill="#ffffff"
        stroke="#4ade80"
        strokeWidth="1.3"
      />
      <text
        x="182"
        y="49"
        textAnchor="middle"
        fill="#0f172a"
        fontSize="7.8"
        fontFamily="var(--font-mono), monospace"
        fontWeight="700"
      >
        merge
      </text>
    </svg>
  );
}

/* ============================================================================
 * VARIANT A — 2x2 Schematic Bento Sheet
 * Enclosed in a lighter neutral architectural frame directly under AvailableAgents.
 * Each cell pairs concise metadata + tags on the left with a bespoke SVG micro-graphic.
 * Compact footprint (~390px tall on desktop, roughly half of AvailableAgents).
 * ========================================================================== */
export function VariantA() {
  return (
    <section
      id="toolbox"
      aria-labelledby="toolbox-heading-a"
      className="mt-10 sm:mt-14 max-w-5xl lg:max-w-6xl mx-auto scroll-mt-32 text-left"
    >
      <div className="rounded-3xl bg-slate-100/90 ring-1 ring-slate-200/90 shadow-soft p-2 sm:p-2.5">
        {/* Compact Toolbar */}
        <div className="px-3 py-2 sm:px-4 sm:py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 shadow-2xs">
              <Wrench className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="toolbox-heading-a"
                className="font-display font-bold text-sm sm:text-base text-slate-950 leading-tight"
              >
                Toolbox
              </h2>
              <p className="text-[11px] font-mono text-slate-600">
                Companion open-source tools to provision, observe, schedule &amp; extend your agents
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 border border-slate-200 text-[11px] font-mono font-semibold text-slate-600">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
            4 companion repos
          </span>
        </div>

        {/* 2x2 Unified Bento Sheet */}
        <div className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden grid grid-cols-1 md:grid-cols-2">
          {TOOLBOX_ITEMS.map((tool, index) => {
            const Icon = tool.icon;
            const borderClasses = [
              index >= 1 ? "border-t border-slate-200/80" : "",
              index === 1 ? "md:border-t-0" : "",
              index % 2 === 1 ? "md:border-l md:border-slate-200/80" : "",
            ].join(" ");

            return (
              <article
                key={tool.id}
                className={`group p-4 sm:p-5 flex flex-col justify-between gap-3 hover:bg-slate-50/60 transition-colors min-w-0 ${borderClasses}`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_148px] gap-3.5 items-start">
                  {/* Text & Metadata */}
                  <div className="min-w-0 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg ${tool.accent.iconBg} ${tool.accent.iconText} inline-flex items-center justify-center shadow-xs shrink-0`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-mono font-extrabold text-sm text-slate-950 truncate leading-tight">
                            {tool.repo}
                          </h3>
                          <span
                            className={`text-[10px] font-mono font-semibold ${tool.accent.text}`}
                          >
                            {tool.category}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 shrink-0 px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${tool.accent.badgeBg} ${tool.accent.badgeText} ${tool.accent.badgeBorder}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${tool.accent.dot}`}
                        />
                        {tool.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {tool.summary}
                    </p>

                    <div className="flex flex-wrap gap-1">
                      {tool.highlights.map((chip) => (
                        <span
                          key={chip}
                          className="px-1.5 py-0.5 rounded bg-slate-100/90 border border-slate-200/90 text-[10px] font-mono font-semibold text-slate-700"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Mini Vector Graphic */}
                  <div
                    className={`hidden sm:flex items-center justify-center rounded-xl border p-1.5 ${tool.accent.softBg} ${tool.accent.softBorder} self-center`}
                  >
                    <ToolSchematic
                      toolId={tool.id}
                      className="w-full h-auto block"
                    />
                  </div>
                </div>

                {/* Compact Footer Row */}
                <footer className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-slate-500 truncate">
                    {tool.worksWith}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {tool.sectionHref && (
                      <a
                        href={tool.sectionHref.href}
                        className="text-slate-500 hover:text-blue-600 font-semibold transition-colors"
                      >
                        {tool.sectionHref.label}
                      </a>
                    )}
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 text-slate-800 font-bold transition-colors"
                    >
                      <GithubMark className="w-3 h-3 fill-current" />
                      <span>Repo</span>
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </footer>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * VARIANT B — Interactive Workbench Deck
 * Radically different layout: NOT a card grid.
 * Left selector rail lists all 4 tools with concise descriptions;
 * Right stage renders a larger architectural vector schematic + command hint + actions.
 * ========================================================================== */
export function VariantB({
  selectedId,
  onSelect,
}: {
  selectedId: ToolId;
  onSelect: (id: ToolId) => void;
}) {
  const tabRefs = useRef<Partial<Record<ToolId, HTMLButtonElement | null>>>({});
  const activeTool =
    TOOLBOX_ITEMS.find((t) => t.id === selectedId) ?? TOOLBOX_ITEMS[0];
  const ActiveIcon = activeTool.icon;

  const handleTabKeyDown = (
    e: ReactKeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      nextIdx = (idx + 1) % TOOLBOX_ITEMS.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      nextIdx = (idx - 1 + TOOLBOX_ITEMS.length) % TOOLBOX_ITEMS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = TOOLBOX_ITEMS.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      const nextId = TOOLBOX_ITEMS[nextIdx].id;
      onSelect(nextId);
      tabRefs.current[nextId]?.focus();
    }
  };

  return (
    <section
      id="toolbox"
      aria-labelledby="toolbox-heading-b"
      className="mt-10 sm:mt-14 max-w-5xl lg:max-w-6xl mx-auto scroll-mt-32 text-left"
    >
      <div className="rounded-2xl bg-white border border-slate-200/95 shadow-soft overflow-hidden">
        {/* Compact Blueprint Header Band */}
        <div className="px-5 py-3.5 bg-blueprint-panel border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-900 text-white shadow-xs">
              <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <h2
              id="toolbox-heading-b"
              className="font-display font-bold text-sm sm:text-base text-slate-950"
            >
              Toolbox
            </h2>
            <span className="hidden sm:inline text-slate-300">/</span>
            <p className="text-xs font-mono text-slate-600">
              Select a tool to inspect its role in the ecosystem
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            01–04 · Open-source operator suite
          </span>
        </div>

        {/* Split Master-Detail Body */}
        <div className="grid grid-cols-1 md:grid-cols-[minmax(250px,40%)_1fr] md:divide-x divide-slate-200">
          {/* Left Selector Rail */}
          <div
            role="tablist"
            aria-label="Toolbox utilities"
            aria-orientation="vertical"
            className="divide-y divide-slate-100 bg-slate-50/60"
          >
            {TOOLBOX_ITEMS.map((tool, idx) => {
              const Icon = tool.icon;
              const isSelected = tool.id === activeTool.id;
              return (
                <button
                  key={tool.id}
                  ref={(el) => {
                    tabRefs.current[tool.id] = el;
                  }}
                  id={`toolbox-tab-${tool.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`toolbox-panel-${tool.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => onSelect(tool.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`w-full text-left px-4 py-3.5 flex items-center gap-3 transition-all cursor-pointer relative ${
                    isSelected
                      ? "bg-white shadow-2xs"
                      : "hover:bg-white/70 text-slate-600"
                  }`}
                >
                  {/* Active left bar */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-0 bottom-0 w-1 transition-opacity ${tool.accent.topBar} ${
                      isSelected ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  <span
                    className={`w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? `${tool.accent.iconBg} ${tool.accent.iconText} shadow-xs`
                        : "bg-white border border-slate-200 text-slate-500"
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-xs sm:text-[13px] font-bold truncate ${
                          isSelected ? "text-slate-950" : "text-slate-700"
                        }`}
                      >
                        {tool.repo}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border shrink-0 ${tool.accent.badgeBg} ${tool.accent.badgeText} ${tool.accent.badgeBorder}`}
                      >
                        {tool.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {tool.shortLine}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Live Schematic & Details Stage */}
          <div
            id={`toolbox-panel-${activeTool.id}`}
            role="tabpanel"
            aria-labelledby={`toolbox-tab-${activeTool.id}`}
            className="p-5 sm:p-6 flex flex-col justify-between gap-4 bg-white min-w-0"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-10 h-10 rounded-xl ${activeTool.accent.iconBg} ${activeTool.accent.iconText} inline-flex items-center justify-center shadow-sm shrink-0`}
                >
                  <ActiveIcon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-mono font-extrabold text-base sm:text-lg text-slate-950 leading-tight">
                      {activeTool.repo}
                    </h3>
                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${activeTool.accent.softBg} ${activeTool.accent.text} ${activeTool.accent.softBorder}`}
                    >
                      {activeTool.stageNum} · {activeTool.stageLabel}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                    {activeTool.category} · {activeTool.worksWith}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {activeTool.sectionHref && (
                  <a
                    href={activeTool.sectionHref.href}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-mono text-[11px] font-semibold transition-colors"
                  >
                    {activeTool.sectionHref.label}
                  </a>
                )}
                <a
                  href={activeTool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white font-mono text-xs font-bold transition-colors shadow-xs"
                >
                  <GithubMark className="w-3.5 h-3.5 fill-current" />
                  <span>GitHub</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Graphic + Description side-by-side inside stage */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-4 items-center">
              <div className="space-y-3 min-w-0">
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {activeTool.summary}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {activeTool.highlights.map((chip) => (
                    <span
                      key={chip}
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-mono font-semibold ${activeTool.accent.softBg} ${activeTool.accent.text} ${activeTool.accent.softBorder}`}
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                <div className="rounded-lg bg-slate-950 text-slate-200 px-3 py-2 font-mono text-[11px] overflow-x-auto">
                  <span className="text-slate-500 select-none">$ </span>
                  <span>{activeTool.commandHint}</span>
                </div>
              </div>

              <div
                className={`rounded-xl border p-2.5 ${activeTool.accent.softBg} ${activeTool.accent.softBorder}`}
              >
                <ToolSchematic
                  toolId={activeTool.id}
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * VARIANT C — Open 4-Column Instrument Strip + Unified Lifecycle Ribbon
 * Radically different layout: NO heavy enclosing frame (lets the blueprint canvas
 * breathe between AvailableAgents and UsageSection). A unified vector connector
 * ribbon links the 4 slim vertical instrument cards across one compact row.
 * ========================================================================== */
export function VariantC() {
  return (
    <section
      id="toolbox"
      aria-labelledby="toolbox-heading-c"
      className="mt-12 sm:mt-16 max-w-5xl lg:max-w-6xl mx-auto scroll-mt-32 text-left"
    >
      {/* Open Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4 sm:mb-5 px-1">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-blue-700 mb-1">
            <Wrench className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
            <span>Ecosystem Toolbox</span>
          </div>
          <h2
            id="toolbox-heading-c"
            className="font-display font-extrabold text-xl sm:text-2xl text-slate-950 tracking-tight leading-tight"
          >
            Toolbox
          </h2>
        </div>

        <p className="text-xs sm:text-[13px] text-slate-600 max-w-md font-sans">
          Four focused utilities around the coding agents — scaffold pools, monitor runs, enforce host limits, and reuse YAML v4 workflows.
        </p>
      </div>

      {/* Desktop Lifecycle Connector Graphic Ribbon */}
      <div
        aria-hidden="true"
        className="hidden lg:block mb-3 px-4"
      >
        <div className="relative grid grid-cols-4 gap-3.5 items-center">
          <div className="absolute left-[12.5%] right-[12.5%] top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-blue-300 via-sky-300 via-violet-300 to-emerald-300" />
          {TOOLBOX_ITEMS.map((tool) => (
            <div
              key={tool.id}
              className="relative z-10 flex justify-center"
            >
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-slate-200 shadow-2xs text-[10px] font-mono font-bold text-slate-700">
                <span className={`w-1.5 h-1.5 rounded-full ${tool.accent.dot}`} />
                <span className="text-slate-400">{tool.stageNum}</span>
                <span className="uppercase tracking-wider">
                  {tool.stageLabel}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 4-Column Instrument Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {TOOLBOX_ITEMS.map((tool) => {
          const Icon = tool.icon;
          return (
            <article
              key={tool.id}
              className="group relative rounded-2xl bg-white/95 hover:bg-white border border-slate-200/95 hover:border-blue-300 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden min-w-0"
            >
              {/* Top Accent Strip */}
              <div
                aria-hidden="true"
                className={`h-1 w-full ${tool.accent.topBar}`}
              />

              {/* Graphic Emblem Banner */}
              <div
                className={`px-3 pt-3 pb-2 border-b border-slate-100 ${tool.accent.softBg}`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`w-7 h-7 rounded-lg ${tool.accent.iconBg} ${tool.accent.iconText} inline-flex items-center justify-center shadow-2xs`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${tool.accent.badgeBg} ${tool.accent.badgeText} ${tool.accent.badgeBorder}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${tool.accent.dot}`}
                    />
                    {tool.status}
                  </span>
                </div>
                <div className="rounded-lg bg-white/85 border border-white/90 p-1 shadow-2xs">
                  <ToolSchematic
                    toolId={tool.id}
                    className="w-full h-auto block"
                  />
                </div>
              </div>

              {/* Body */}
              <div className="p-3.5 flex flex-col gap-2 flex-1">
                <div>
                  <h3 className="font-mono font-extrabold text-sm text-slate-950 truncate">
                    {tool.repo}
                  </h3>
                  <div
                    className={`text-[10px] font-mono font-semibold ${tool.accent.text}`}
                  >
                    {tool.category}
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {tool.summary}
                </p>

                <div className="flex flex-wrap gap-1 mt-auto pt-1">
                  {tool.highlights.map((chip) => (
                    <span
                      key={chip}
                      className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200/80 text-[10px] font-mono font-semibold text-slate-700"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <footer className="px-3.5 py-2.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] font-mono">
                {tool.sectionHref ? (
                  <a
                    href={tool.sectionHref.href}
                    className="text-slate-500 hover:text-blue-600 font-semibold truncate transition-colors"
                  >
                    {tool.sectionHref.label}
                  </a>
                ) : (
                  <span className="text-slate-400 truncate">
                    {tool.worksWith}
                  </span>
                )}
                <a
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 shrink-0 font-bold text-slate-800 hover:text-blue-600 transition-colors"
                >
                  <GithubMark className="w-3 h-3 fill-current" />
                  <span>GitHub</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </a>
              </footer>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ToolboxPrototypeInner() {
  const searchParams = useSearchParams();
  const rawVariant = searchParams.get("variant")?.toUpperCase();
  const variant: VariantKey =
    rawVariant === "A" || rawVariant === "B" || rawVariant === "C"
      ? rawVariant
      : "A";

  const [selectedTool, setSelectedTool] = useState<ToolId>("agent-forge");

  const stateSummary =
    variant === "B"
      ? `active: ${selectedTool} · 4 tools`
      : "4 tools · below Available Agents";

  return (
    <>
      {variant === "A" && <VariantA />}
      {variant === "B" && (
        <VariantB selectedId={selectedTool} onSelect={setSelectedTool} />
      )}
      {variant === "C" && <VariantC />}
      <PrototypeSwitcher
        variants={VARIANTS}
        current={variant}
        stateSummary={stateSummary}
        jumpHref="#toolbox"
      />
    </>
  );
}

export function ToolboxPrototype() {
  return (
    <Suspense fallback={<VariantA />}>
      <ToolboxPrototypeInner />
    </Suspense>
  );
}
