"use client";

// THROWAWAY PROTOTYPE SWITCHER — gated out of production builds.
// Cycles `?variant=` via Next App Router (`router.replace` with `scroll: false`)
// and surfaces the active variant + state at the bottom-centre of the viewport.

import { useCallback, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";

export interface PrototypeVariantMeta {
  key: string;
  name?: string;
}

export function PrototypeSwitcher({
  variants,
  current,
  stateSummary,
  jumpHref = "#toolbox",
}: {
  variants: readonly PrototypeVariantMeta[];
  current: string;
  stateSummary?: string;
  jumpHref?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentIdx = Math.max(
    0,
    variants.findIndex((v) => v.key === current),
  );
  const active = variants[currentIdx] ?? variants[0];

  const selectVariant = useCallback(
    (nextKey: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("variant", nextKey);
      const hash = typeof window !== "undefined" ? window.location.hash : "";
      router.replace(`${pathname}?${params.toString()}${hash}`, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  const cycle = useCallback(
    (delta: -1 | 1) => {
      if (variants.length === 0) return;
      const nextIdx = (currentIdx + delta + variants.length) % variants.length;
      selectVariant(variants[nextIdx].key);
    },
    [currentIdx, selectVariant, variants],
  );

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;

      const el = document.activeElement as HTMLElement | null;
      if (
        el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.tagName === "SELECT" ||
          el.isContentEditable ||
          el.closest('[contenteditable="true"]') ||
          el.getAttribute("role") === "tab")
      ) {
        return;
      }

      e.preventDefault();
      cycle(e.key === "ArrowLeft" ? -1 : 1);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cycle]);

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Prototype variant switcher"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-slate-950/95 text-white px-2.5 py-1.5 shadow-2xl ring-2 ring-amber-400/80 backdrop-blur-md font-mono text-xs max-w-[95vw]"
    >
      <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold tracking-wider uppercase">
        Prototype
      </span>

      <button
        type="button"
        onClick={() => cycle(-1)}
        aria-label="Previous variant"
        title="Previous variant (←)"
        className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
      </button>

      <div className="px-2 text-center leading-tight whitespace-nowrap">
        <div className="font-bold text-amber-300">
          {active?.name ? `${active.key} (${active.name})` : active?.key}
        </div>
        {stateSummary && (
          <div className="text-[10px] text-slate-400">{stateSummary}</div>
        )}
      </div>

      <button
        type="button"
        onClick={() => cycle(1)}
        aria-label="Next variant"
        title="Next variant (→)"
        className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors cursor-pointer"
      >
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </button>

      <a
        href={jumpHref}
        className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white text-[10px] font-semibold transition-colors"
      >
        Jump ↓
      </a>
    </div>
  );
}
