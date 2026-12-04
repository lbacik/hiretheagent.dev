"use client";

import { useCallback, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, FlaskConical } from "lucide-react";

export interface PrototypeVariantOption {
  key: string;
  name: string;
  summary?: string;
}

interface PrototypeSwitcherProps {
  variants: readonly PrototypeVariantOption[];
  current: string;
  paramName?: string;
  /** Optional anchor hash to keep visible/consistent when cycling. */
  sectionLabel?: string;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  if (target.closest("[contenteditable='true'], [role='tablist']")) return true;
  return false;
}

export function PrototypeSwitcher({
  variants,
  current,
  paramName = "variant",
  sectionLabel = "Prototype",
}: PrototypeSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentIndex = Math.max(
    0,
    variants.findIndex((v) => v.key === current),
  );
  const active = variants[currentIndex] ?? variants[0];

  const selectVariant = useCallback(
    (nextKey: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(paramName, nextKey);
      const hash = typeof window !== "undefined" ? window.location.hash : "";
      router.replace(`${pathname}?${params.toString()}${hash}`, {
        scroll: false,
      });
    },
    [pathname, paramName, router, searchParams],
  );

  const step = useCallback(
    (delta: number) => {
      if (variants.length === 0) return;
      const nextIndex =
        (currentIndex + delta + variants.length) % variants.length;
      selectVariant(variants[nextIndex].key);
    },
    [currentIndex, selectVariant, variants],
  );

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (isEditableElement(e.target)) return;
      if (document.querySelector("dialog[open]")) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step]);

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-1.5rem)]">
      <div
        role="toolbar"
        aria-label={`${sectionLabel} variant switcher`}
        className="flex items-center gap-1.5 rounded-full bg-slate-950/95 text-white border border-amber-400/50 shadow-2xl backdrop-blur-md px-2 py-1.5 ring-1 ring-white/10"
      >
        <span className="hidden sm:inline-flex items-center gap-1 pl-2 pr-1 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300 select-none">
          <FlaskConical className="w-3 h-3" aria-hidden="true" />
          <span>{sectionLabel}</span>
        </span>

        <span
          role="separator"
          aria-orientation="vertical"
          className="hidden sm:block h-4 border-l border-slate-700"
        />

        <div
          role="group"
          aria-label="Cycle variants"
          className="flex items-center gap-1"
        >
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous prototype variant"
            title="Previous variant (←)"
            className="min-w-8 min-h-8 inline-flex items-center justify-center rounded-full bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          <div
            aria-live="polite"
            className="px-2.5 py-1 text-center min-w-0 select-none"
          >
            <div className="flex items-center justify-center gap-1.5 font-mono text-xs leading-tight">
              <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold text-[11px]">
                {active.key}
              </span>
              <span className="font-semibold text-white truncate max-w-[14rem] sm:max-w-xs">
                {active.name}
              </span>
              <span className="text-[10px] text-slate-400 tabular-nums shrink-0">
                {currentIndex + 1}/{variants.length}
              </span>
            </div>
            {active.summary && (
              <div className="hidden md:block text-[10px] font-mono text-slate-400 truncate max-w-md mt-0.5">
                {active.summary}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next prototype variant"
            title="Next variant (→)"
            className="min-w-8 min-h-8 inline-flex items-center justify-center rounded-full bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <span
          role="separator"
          aria-orientation="vertical"
          className="hidden sm:block h-4 border-l border-slate-700"
        />

        <div
          role="group"
          aria-label="Direct variant selection"
          className="hidden sm:flex items-center gap-1 pr-1"
        >
          {variants.map((v) => {
            const isSelected = v.key === active.key;
            return (
              <button
                key={v.key}
                type="button"
                aria-pressed={isSelected}
                onClick={() => selectVariant(v.key)}
                title={`${v.key} (${v.name})`}
                className={`min-w-7 min-h-7 px-2 rounded-full font-mono text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer ${
                  isSelected
                    ? "bg-amber-400 text-slate-950"
                    : "bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white"
                }`}
              >
                {v.key}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
