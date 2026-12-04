"use client";

// PROTOTYPE (throwaway): Three structurally different variants of the lower
// right-column automation additions in Stage 02 (Planning) and Stage 04
// (PR review & merge), switchable via ?variant=, on the existing / route.

import { useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  ExternalLink,
  GitMerge,
  GitPullRequest,
  ListChecks,
  ListTodo,
  RotateCcw,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react";
import { getArticles } from "@/lib/articles";
import type { PrototypeVariantOption } from "./PrototypeSwitcher";

export type StageAutomationVariantKey = "A" | "B" | "C";

export const STAGE_AUTOMATION_VARIANTS: readonly PrototypeVariantOption[] = [
  {
    key: "A",
    name: "Dark Footer Dock",
    summary: "High-contrast dark dock attached to the mock card",
  },
  {
    key: "B",
    name: "Detached Blueprint Companion",
    summary: "Separate dashed blueprint panel below the pure GitHub card",
  },
  {
    key: "C",
    name: "Tabbed Automation Deck",
    summary: "Pipeline callout (S02) & 2-tab automation deck (S04)",
  },
] as const;

const AUTOPILOT_ARTICLE =
  getArticles().find((a) => a.title === "Agents on Autopilot") ?? {
    title: "Agents on Autopilot",
    url: "https://lbacik.medium.com/agents-on-autopilot-e5f17554553e",
    subtitle: "From interactive copilots to unattended containerised workers",
    readingTime: "7 min read",
  };

/* =========================================================================
   SHARED UPPER MOCK CONTENT (pure GitHub Issue / PR preview)
   ========================================================================= */

function PlanningIssueHeader() {
  return (
    <div className="bg-slate-100/90 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <ListTodo className="w-3.5 h-3.5 text-blue-600" />
        <span className="text-[11px] text-slate-700 font-semibold">
          GitHub Issue #142 (ready-for-agent)
        </span>
      </div>
      <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded text-[10px] font-bold">
        Open
      </span>
    </div>
  );
}

function PlanningIssueBody() {
  return (
    <div className="p-4 sm:p-5 space-y-3.5">
      <div>
        <h5 className="font-display font-bold text-slate-950 text-sm leading-snug">
          Fix token refresh mutex lock during concurrent HTTP 401 re-auth
        </h5>
        <div className="flex flex-wrap items-center gap-2 mt-2">
          <span className="bg-blue-600 text-white font-bold px-2 py-0.5 rounded text-[10px] shadow-sm">
            ready-for-agent
          </span>
          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] border border-slate-200">
            backend
          </span>
          <span className="bg-purple-100 text-purple-800 px-2 py-0.5 rounded text-[10px] border border-purple-200">
            docker-sandbox
          </span>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
          Acceptance Criteria (DoD)
        </div>
        <ul className="space-y-1.5 text-slate-700 text-[11px]">
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
            Add unit test simulating 5 simultaneous 401 refresh requests.
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
            Ensure refresh endpoint is invoked exactly once.
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
            All existing middleware unit &amp; integration tests pass.
          </li>
        </ul>
      </div>

      <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-[11px] flex items-center justify-between gap-2">
        <span>DELIVERABLE: Ready for autonomous agent dispatch.</span>
        <span className="text-[10px] font-bold text-blue-700 shrink-0">
          Webhook Active
        </span>
      </div>
    </div>
  );
}

interface ReviewProps {
  mergeApproved: boolean;
  onRequestChanges: () => void;
  onApprove: () => void;
}

function ReviewPrHeader() {
  return (
    <div className="bg-slate-100/90 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <GitPullRequest className="w-3.5 h-3.5 text-purple-600" />
        <span className="text-[11px] text-slate-800 font-semibold">
          PR #287: Fix token refresh mutex lock
        </span>
      </div>
      <span className="bg-purple-100 text-purple-800 border border-purple-200 px-2 py-0.5 rounded text-[10px] font-bold">
        Review Pending
      </span>
    </div>
  );
}

function ReviewPrBody({
  mergeApproved,
  onRequestChanges,
  onApprove,
}: ReviewProps) {
  return (
    <div className="p-4 sm:p-5 space-y-3.5">
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Merge Gate Checks
        </div>
        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between text-emerald-700 font-semibold">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Acceptance criteria met
            </span>
            <span>Passed</span>
          </div>
          <div className="flex items-center justify-between text-emerald-700 font-semibold">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Docker sandbox tests
            </span>
            <span>14/14 Passed</span>
          </div>
          <div className="flex items-center justify-between text-amber-700 font-semibold">
            <span className="flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" /> Human reviewer sign-off
            </span>
            <span>{mergeApproved ? "Approved ✓" : "Awaiting Decision"}</span>
          </div>
        </div>
      </div>

      {mergeApproved ? (
        <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3.5 text-center animate-in fade-in zoom-in-95">
          <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center mb-1">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="font-display font-bold text-slate-900 text-sm">
            Pull Request Merged into main!
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5">
            Isolated sandbox cleaned up. Issue #142 closed automatically.
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-[11px] text-slate-600">
            As a human tech lead, evaluate the code diff and either approve the PR or request adjustments:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              onClick={onRequestChanges}
              className="p-2.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
              <span>Request Changes (Rework)</span>
            </button>
            <button
              type="button"
              onClick={onApprove}
              className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-all text-center cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
            >
              <GitMerge className="w-3.5 h-3.5" />
              <span>Approve &amp; Merge PR</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   VARIANT A — DARK FOOTER DOCK (Attached slate-900 dock, mirrors Stage 01)
   ========================================================================= */

export function Stage02VariantA() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col h-full font-mono text-xs">
      <PlanningIssueHeader />
      <div className="flex-1 flex flex-col justify-between">
        <PlanningIssueBody />

        {/* Dark Footer Dock */}
        <div className="mt-auto bg-slate-900 text-slate-100 border-t border-slate-800 px-4 sm:px-5 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-wider">
                <span className="inline-flex items-center gap-1 text-indigo-300 font-bold">
                  <Bot className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
                  <span>Optional · coding-agent</span>
                </span>
                <code className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 normal-case font-semibold">
                  agent:triage
                </code>
              </div>
              <p className="text-xs font-sans text-slate-300 leading-relaxed">
                You can also delegate issue triage &amp; scoping to{" "}
                <strong className="text-white font-mono text-[11px]">
                  coding-agent
                </strong>{" "}
                — it drafts a triage brief &amp; draft PR and can relay straight to{" "}
                <span className="font-mono text-[11px] text-emerald-300">
                  implement
                </span>
                .
              </p>
            </div>

            <a
              href="#agents-workflow-triage"
              className="inline-flex items-center justify-center gap-1.5 self-start sm:self-center shrink-0 px-3 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white font-mono text-[11px] font-bold transition-colors shadow-xs"
            >
              <span>triage-v4 workflow</span>
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Stage04VariantA(props: ReviewProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col h-full font-mono text-xs">
      <ReviewPrHeader />
      <div className="flex-1 flex flex-col justify-between">
        <ReviewPrBody {...props} />

        {/* Dark 2-Column Footer Dock */}
        <div className="mt-auto bg-slate-900 text-slate-100 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
          {/* Left: coding-agent merge-v4 */}
          <div className="p-4 flex flex-col justify-between gap-2.5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                <span className="inline-flex items-center gap-1 text-indigo-300 font-bold uppercase tracking-wider">
                  <Bot className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
                  <span>coding-agent</span>
                </span>
                <code className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 font-semibold">
                  agent:merge
                </code>
              </div>
              <p className="text-[11px] font-sans text-slate-300 leading-relaxed">
                Can also handle failing CI, self-review, base sync &amp; merge conflicts autonomously via the{" "}
                <span className="font-mono text-white">merge-v4</span> workflow.
              </p>
            </div>
            <a
              href="#agents-workflow-merge"
              className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-indigo-300 hover:text-white transition-colors"
            >
              <span>Inspect merge-v4 workflow</span>
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          {/* Right: Auto-merge + Agents on Autopilot */}
          <div className="p-4 flex flex-col justify-between gap-2.5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                <span className="inline-flex items-center gap-1 text-emerald-300 font-bold uppercase tracking-wider">
                  <Zap className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Auto-merge</span>
                </span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-200 border border-emerald-400/30 font-semibold">
                  Unattended
                </span>
              </div>
              <p className="text-[11px] font-sans text-slate-300 leading-relaxed">
                With strong test gates &amp; GitHub auto-merge armed, verified PRs can land automatically without manual clicks.
              </p>
            </div>
            <a
              href={AUTOPILOT_ARTICLE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-amber-300 hover:text-amber-200 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{AUTOPILOT_ARTICLE.title}</span>
              <ExternalLink className="w-3 h-3 shrink-0 opacity-80" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   VARIANT B — DETACHED BLUEPRINT COMPANION (Separate dashed sibling card)
   ========================================================================= */

export function Stage02VariantB() {
  return (
    <div className="flex flex-col gap-3 h-full font-mono text-xs">
      {/* Pure GitHub Issue Mock Card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <PlanningIssueHeader />
        <PlanningIssueBody />
      </div>

      {/* Detached Blueprint Companion Card */}
      <div className="mt-auto rounded-2xl border border-dashed border-indigo-300 bg-blueprint-panel p-3.5 sm:p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-800">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
            <span>Automate Planning with coding-agent</span>
          </div>
          <code className="text-[10px] px-2 py-0.5 rounded bg-white text-indigo-700 border border-indigo-200 font-semibold">
            triage-v4 · agent:triage
          </code>
        </div>

        <a
          href="#agents-workflow-triage"
          className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-white/95 hover:bg-white border border-indigo-200/90 hover:border-indigo-400 px-3.5 py-3 transition-all shadow-2xs"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
              <ListChecks className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-xs font-sans text-slate-700 leading-relaxed">
              Let <strong className="font-mono text-[11px] text-slate-900">coding-agent</strong> run{" "}
              <strong className="font-mono text-[11px] text-indigo-700">triage</strong> on raw issues — producing a triage brief, draft PR, and optional handoff to implementation.
            </p>
          </div>
          <span className="inline-flex items-center justify-center gap-1.5 self-start sm:self-center shrink-0 px-2.5 py-1.5 rounded-lg bg-indigo-50 group-hover:bg-indigo-600 text-indigo-700 group-hover:text-white border border-indigo-200 group-hover:border-indigo-600 text-[11px] font-bold transition-colors">
            <span>Available Agents</span>
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </a>
      </div>
    </div>
  );
}

export function Stage04VariantB(props: ReviewProps) {
  return (
    <div className="flex flex-col gap-3 h-full font-mono text-xs">
      {/* Pure GitHub PR Mock Card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <ReviewPrHeader />
        <ReviewPrBody {...props} />
      </div>

      {/* Detached Blueprint Companion with 2 Stacked Horizontal Rows */}
      <div className="mt-auto rounded-2xl border border-dashed border-indigo-300 bg-blueprint-panel p-3.5 sm:p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-indigo-800">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
            <span>Autonomous Merge &amp; Autopilot Options</span>
          </span>
          <span className="text-slate-500 font-medium normal-case">Optional</span>
        </div>

        <div className="space-y-2">
          {/* Row 1: coding-agent merge-v4 */}
          <a
            href="#agents-workflow-merge"
            className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl bg-white/95 hover:bg-white border border-indigo-200/90 hover:border-indigo-400 px-3 py-2.5 transition-all shadow-2xs"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0 mt-0.5">
                <GitMerge className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-display font-bold text-slate-950 text-xs">
                    coding-agent · merge-v4
                  </span>
                  <code className="text-[10px] px-1.5 py-0.25 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                    agent:merge
                  </code>
                </div>
                <p className="text-[11px] font-sans text-slate-600 leading-snug mt-0.5">
                  Fixes failing CI, self-reviews, syncs base &amp; resolves conflicts automatically.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center justify-center gap-1 self-start sm:self-center shrink-0 sm:min-w-[132px] px-2.5 py-1.5 rounded-lg bg-indigo-50 group-hover:bg-indigo-600 text-indigo-700 group-hover:text-white border border-indigo-200 group-hover:border-indigo-600 text-[10.5px] font-bold transition-colors">
              <span>merge-v4</span>
              <ArrowDown className="w-3 h-3" aria-hidden="true" />
            </span>
          </a>

          {/* Row 2: Auto-merge + Medium article */}
          <a
            href={AUTOPILOT_ARTICLE.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl bg-white/95 hover:bg-white border border-amber-200/90 hover:border-amber-400 px-3 py-2.5 transition-all shadow-2xs"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-amber-100 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-display font-bold text-slate-950 text-xs">
                    Auto-merge · Unattended PRs
                  </span>
                  <span className="text-[10px] px-1.5 py-0.25 rounded bg-amber-50 text-amber-800 border border-amber-200">
                    Medium · {AUTOPILOT_ARTICLE.readingTime}
                  </span>
                </div>
                <p className="text-[11px] font-sans text-slate-600 leading-snug mt-0.5">
                  Arm GitHub auto-merge behind deterministic CI gates — read{" "}
                  <strong className="text-slate-900">&ldquo;{AUTOPILOT_ARTICLE.title}&rdquo;</strong>.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center justify-center gap-1 self-start sm:self-center shrink-0 sm:min-w-[132px] px-2.5 py-1.5 rounded-lg bg-amber-50 group-hover:bg-amber-600 text-amber-900 group-hover:text-white border border-amber-200 group-hover:border-amber-600 text-[10.5px] font-bold transition-colors">
              <span>Read article</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   VARIANT C — TABBED AUTOMATION DECK (Inline pipeline + interactive 2-tab deck)
   ========================================================================= */

export function Stage02VariantC() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col h-full font-mono text-xs">
      <PlanningIssueHeader />
      <div className="flex-1 flex flex-col justify-between">
        <PlanningIssueBody />

        {/* Inline Editorial Pipeline Callout */}
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 mt-auto space-y-3">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
            <span>Or run with coding-agent</span>
            <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
          </div>

          <div className="rounded-r-xl border border-slate-200 border-l-4 border-l-indigo-500 bg-indigo-50/40 p-3.5 space-y-2.5">
            {/* Micro pipeline visualization */}
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
              <span className="px-2 py-0.5 rounded bg-indigo-600 text-white font-bold">
                agent:triage
              </span>
              <ArrowRight className="w-3 h-3 text-indigo-400" aria-hidden="true" />
              <span className="px-2 py-0.5 rounded bg-white border border-indigo-200 text-slate-700 font-semibold">
                triage brief &amp; draft PR
              </span>
              <ArrowRight className="w-3 h-3 text-indigo-400" aria-hidden="true" />
              <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                relay → implement
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p className="text-xs font-sans text-slate-600 leading-relaxed">
                <strong className="font-mono text-[11px] text-slate-900">coding-agent</strong> ships a ready-made{" "}
                <strong className="font-mono text-[11px] text-indigo-700">triage-v4</strong> YAML workflow for autonomous planning &amp; issue scoping.
              </p>
              <a
                href="#agents-workflow-triage"
                className="inline-flex items-center gap-1 shrink-0 font-mono text-[11px] font-bold text-indigo-700 hover:text-indigo-900 underline decoration-indigo-300 hover:decoration-indigo-600 underline-offset-4"
              >
                <span>See triage-v4 config</span>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Stage04VariantC(props: ReviewProps) {
  const [tab, setTab] = useState<"merge" | "autopilot">("merge");

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col h-full font-mono text-xs">
      <ReviewPrHeader />
      <div className="flex-1 flex flex-col justify-between">
        <ReviewPrBody {...props} />

        {/* Interactive 2-Tab Automation Deck */}
        <div className="mt-auto border-t border-slate-200 bg-slate-50/90 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <Workflow className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
              <span>Automate Stage 04</span>
            </span>

            <div
              role="tablist"
              aria-label="Stage 04 automation options"
              className="inline-flex items-center rounded-lg bg-white border border-slate-200 p-0.5 shadow-2xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === "merge"}
                onClick={() => setTab("merge")}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10.5px] font-bold transition-colors cursor-pointer ${
                  tab === "merge"
                    ? "bg-indigo-600 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Bot className="w-3 h-3" aria-hidden="true" />
                <span>coding-agent (merge)</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "autopilot"}
                onClick={() => setTab("autopilot")}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10.5px] font-bold transition-colors cursor-pointer ${
                  tab === "autopilot"
                    ? "bg-amber-600 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Zap className="w-3 h-3" aria-hidden="true" />
                <span>Auto-merge</span>
              </button>
            </div>
          </div>

          {tab === "merge" ? (
            <div
              role="tabpanel"
              className="rounded-xl bg-white border border-indigo-200/80 p-3.5 space-y-2.5 shadow-2xs"
            >
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                <span className="px-2 py-0.5 rounded bg-indigo-600 text-white font-bold">
                  agent:merge
                </span>
                <ArrowRight className="w-3 h-3 text-indigo-400" aria-hidden="true" />
                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                  CI fix &amp; self-review
                </span>
                <ArrowRight className="w-3 h-3 text-indigo-400" aria-hidden="true" />
                <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                  sync base &amp; green CI
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <p className="text-xs font-sans text-slate-600 leading-relaxed">
                  Use <strong className="font-mono text-[11px] text-slate-900">coding-agent</strong> to autonomously recover failing PR CI checks and resolve base-branch merge conflicts.
                </p>
                <a
                  href="#agents-workflow-merge"
                  className="inline-flex items-center justify-center gap-1.5 shrink-0 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 hover:border-indigo-600 text-[11px] font-bold transition-colors"
                >
                  <span>merge-v4 config</span>
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <a
              role="tabpanel"
              href={AUTOPILOT_ARTICLE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block rounded-xl bg-white border border-amber-200/90 hover:border-amber-400 p-3.5 shadow-2xs transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold">
                      GitHub Auto-merge
                    </span>
                    <span className="text-slate-500">
                      Medium · {AUTOPILOT_ARTICLE.readingTime}
                    </span>
                  </div>
                  <div className="font-display font-bold text-slate-950 text-sm group-hover:text-amber-900 transition-colors">
                    {AUTOPILOT_ARTICLE.title}
                  </div>
                  <p className="text-xs font-sans text-slate-600 leading-relaxed">
                    {AUTOPILOT_ARTICLE.subtitle} — how deterministic test gates &amp; auto-merge enable unattended PR delivery.
                  </p>
                </div>
                <span className="inline-flex items-center justify-center gap-1.5 self-start sm:self-center shrink-0 px-3 py-1.5 rounded-lg bg-amber-50 group-hover:bg-amber-600 text-amber-900 group-hover:text-white border border-amber-200 group-hover:border-amber-600 text-[11px] font-bold transition-colors">
                  <span>Read on Medium</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
