"use client";

// PROTOTYPE (throwaway): Shared floating bottom-centre variant switcher for UI prototypes.
// Hidden in production builds. Move to a throwaway branch once a variant wins.

import { useCallback, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface PrototypeVariantOption {
  key: string;
  name: string;
  summary: string;
}

export function PrototypeSwitcher({
  variants,
  activeStepLabel,
  onSelectStep,
}: {
  variants: readonly PrototypeVariantOption[];
  activeStepLabel?: string;
  onSelectStep?: (stepIndex: number) => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentKey =
    variants.find((v) => v.key === searchParams.get("variant"))?.key ??
    variants[0].key;
  const currentIndex = variants.findIndex((v) => v.key === currentKey);
  const current = variants[currentIndex] ?? variants[0];

  const selectVariant = useCallback(
    (nextKey: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("variant", nextKey);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const cycle = useCallback(
    (delta: number) => {
      const nextIdx = (currentIndex + delta + variants.length) % variants.length;
      selectVariant(variants[nextIdx].key);
    },
    [currentIndex, selectVariant, variants],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable ||
          target.getAttribute("role") === "tab")
      ) {
        return;
      }
      e.preventDefault();
      cycle(e.key === "ArrowLeft" ? -1 : 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cycle]);

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <aside
      aria-label="UI prototype variant switcher"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-1.5rem)]"
    >
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-slate-950/95 text-white border border-slate-700/90 shadow-2xl backdrop-blur-md px-2.5 py-2 font-mono text-xs">
        <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold uppercase tracking-wider">
          Prototype
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => cycle(-1)}
            aria-label="Previous prototype variant"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-center min-w-[200px] sm:min-w-[240px]">
            <div className="font-bold text-white leading-tight">
              {current.key} ({current.name})
            </div>
            <div className="text-[10px] text-slate-400 truncate max-w-[260px]">
              {activeStepLabel ? `${activeStepLabel} · ` : ""}
              {current.summary}
            </div>
          </div>

          <button
            type="button"
            onClick={() => cycle(1)}
            aria-label="Next prototype variant"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {onSelectStep && (
          <div className="flex items-center gap-1 pl-1.5 border-l border-slate-800">
            <button
              type="button"
              onClick={() => onSelectStep(1)}
              className={`px-2 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                activeStepLabel === "Stage 02"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:text-white"
              }`}
            >
              S02
            </button>
            <button
              type="button"
              onClick={() => onSelectStep(3)}
              className={`px-2 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                activeStepLabel === "Stage 04"
                  ? "bg-amber-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:text-white"
              }`}
            >
              S04
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
