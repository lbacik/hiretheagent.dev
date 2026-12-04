import {
  Activity,
  ArrowUpRight,
  GitFork,
  Hammer,
  SlidersHorizontal,
  Wrench,
  type LucideIcon,
} from "lucide-react";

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
  url: string;
  category: string;
  status: "Available" | "Active Dev" | "Catalog";
  summary: string;
  highlights: readonly string[];
  sectionHref: { href: string; label: string; ariaLabel: string };
  icon: LucideIcon;
  accent: {
    iconBg: string;
    iconText: string;
    softBg: string;
    text: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    dot: string;
    topBar: string;
  };
}

const TOOLBOX_ITEMS: readonly ToolboxItem[] = [
  {
    id: "agent-forge",
    stageNum: "01",
    stageLabel: "Provision",
    repo: "agent-forge",
    url: "https://github.com/lbacik/agent-forge",
    category: "CLI & Skills",
    status: "Available",
    summary:
      "Skills and helper scripts to provision, scale, debug, and operate dedicated Docker agent instances — plus one-command dashboard deployment.",
    highlights: ["create-agent", "manage-pool", "operate-agent"],
    sectionHref: {
      href: "#quick-start",
      label: "Quick start ↓",
      ariaLabel: "Jump to Quick start section for agent-forge",
    },
    icon: Hammer,
    accent: {
      iconBg: "bg-blue-600",
      iconText: "text-white",
      softBg: "bg-blue-50/75",
      text: "text-blue-700",
      badgeBg: "bg-blue-50",
      badgeText: "text-blue-700",
      badgeBorder: "border-blue-200",
      dot: "bg-blue-600",
      topBar: "bg-blue-600",
    },
  },
  {
    id: "agent-dashboard",
    stageNum: "02",
    stageLabel: "Observe",
    repo: "agent-dashboard",
    url: "https://github.com/lbacik/agent-dashboard",
    category: "Web UI",
    status: "Available",
    summary:
      "Self-hosted web UI that auto-discovers agent containers, tracks outcomes and USD spend, streams events, and sends 2-step control commands.",
    highlights: ["Fleet Overview", "Unit Cockpit", "2-Step Control"],
    sectionHref: {
      href: "#dashboard",
      label: "Dashboard ↓",
      ariaLabel: "Jump to Agent Dashboard section",
    },
    icon: Activity,
    accent: {
      iconBg: "bg-sky-600",
      iconText: "text-white",
      softBg: "bg-sky-50/75",
      text: "text-sky-700",
      badgeBg: "bg-sky-50",
      badgeText: "text-sky-700",
      badgeBorder: "border-sky-200",
      dot: "bg-sky-600",
      topBar: "bg-sky-600",
    },
  },
  {
    id: "agent-orchestrator",
    stageNum: "03",
    stageLabel: "Schedule",
    repo: "agent-orchestrator",
    url: "https://github.com/lbacik/agent-orchestrator",
    category: "Host Scheduler",
    status: "Active Dev",
    summary:
      "Single-host FastAPI + HTMX scheduler that keeps selected Docker workers within a host-wide Running limit using priority, preemption, and safe Drain.",
    highlights: ["Running Limit", "Priority", "Safe Drain"],
    sectionHref: {
      href: "#roadmap",
      label: "Roadmap ↓",
      ariaLabel: "Jump to Roadmap section for agent-orchestrator",
    },
    icon: SlidersHorizontal,
    accent: {
      iconBg: "bg-violet-600",
      iconText: "text-white",
      softBg: "bg-violet-50/75",
      text: "text-violet-700",
      badgeBg: "bg-amber-50",
      badgeText: "text-amber-800",
      badgeBorder: "border-amber-200",
      dot: "bg-amber-500",
      topBar: "bg-violet-600",
    },
  },
  {
    id: "agent-workflows",
    stageNum: "04",
    stageLabel: "Define",
    repo: "agent-workflows",
    url: "https://github.com/lbacik/agent-workflows",
    category: "YAML v4 Catalog",
    status: "Catalog",
    summary:
      "Reusable version: 4 declarative YAML step-workflow definitions with validation fix-up loops, relays, and handoff routes for coding-agent.",
    highlights: ["triage-v4", "implement-v4", "merge-v4"],
    sectionHref: {
      href: "#agents",
      label: "Inspect graphs ↑",
      ariaLabel: "Jump to Available Agents to inspect coding-agent workflow graphs",
    },
    icon: GitFork,
    accent: {
      iconBg: "bg-emerald-600",
      iconText: "text-white",
      softBg: "bg-emerald-50/75",
      text: "text-emerald-700",
      badgeBg: "bg-emerald-50",
      badgeText: "text-emerald-800",
      badgeBorder: "border-emerald-200",
      dot: "bg-emerald-600",
      topBar: "bg-emerald-600",
    },
  },
] as const;

function GithubMark({
  className = "w-3 h-3 fill-current",
}: {
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function ToolSchematic({ toolId }: { toolId: ToolId }) {
  if (toolId === "agent-forge") {
    return (
      <svg
        viewBox="0 0 220 96"
        className="w-full h-auto block"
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

        <path
          d="M92 48 H114 M114 24 V72 M114 24 H130 M114 48 H130 M114 72 H130"
          fill="none"
          stroke="#3b82f6"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="114" cy="48" r="2.8" fill="#2563eb" />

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
        className="w-full h-auto block"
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
        className="w-full h-auto block"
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

  return (
    <svg
      viewBox="0 0 220 96"
      className="w-full h-auto block"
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

export function Toolbox() {
  return (
    <section
      id="toolbox"
      aria-labelledby="toolbox-heading"
      className="mt-12 sm:mt-16 max-w-5xl lg:max-w-6xl mx-auto scroll-mt-[var(--sticky-content-offset)] text-left"
    >
      {/* Open Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4 sm:mb-5 px-1">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-blue-700 mb-1">
            <Wrench className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
            <span>Ecosystem Toolbox</span>
          </div>
          <h2
            id="toolbox-heading"
            className="font-display font-extrabold text-xl sm:text-2xl text-slate-950 tracking-tight leading-tight"
          >
            Toolbox
          </h2>
        </div>

        <p className="text-xs sm:text-[13px] text-slate-600 max-w-md font-sans">
          Four focused utilities around the coding agents — scaffold pools,
          monitor runs, enforce host limits, and reuse YAML v4 workflows.
        </p>
      </div>

      {/* Desktop Lifecycle Connector Ribbon */}
      <div aria-hidden="true" className="hidden lg:block mb-3 px-4">
        <div className="relative grid grid-cols-4 gap-3.5 items-center">
          <div className="absolute left-[12.5%] right-[12.5%] top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-blue-300 via-sky-300 via-violet-300 to-emerald-300" />
          {TOOLBOX_ITEMS.map((tool) => (
            <div key={tool.id} className="relative z-10 flex justify-center">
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
                      aria-hidden="true"
                    />
                    {tool.status}
                  </span>
                </div>
                <div className="rounded-lg bg-white/85 border border-white/90 p-1 shadow-2xs">
                  <ToolSchematic toolId={tool.id} />
                </div>
              </div>

              {/* Card Body */}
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

              {/* Card Footer */}
              <footer className="px-3.5 py-2.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] font-mono">
                <a
                  href={tool.sectionHref.href}
                  aria-label={tool.sectionHref.ariaLabel}
                  className="text-slate-500 hover:text-blue-600 font-semibold truncate transition-colors rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  {tool.sectionHref.label}
                </a>
                <a
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${tool.repo} on GitHub`}
                  className="inline-flex items-center gap-1 shrink-0 font-bold text-slate-800 hover:text-blue-600 transition-colors rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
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
