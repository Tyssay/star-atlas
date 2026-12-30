import { AtlasBackdrop } from "@/shared/components/atlas-backdrop";
import { BrandMark } from "@/shared/components/brand-mark";

export default function Loading() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-brand-950 px-4 text-white">
      <AtlasBackdrop className="absolute inset-0 h-full w-full text-white opacity-50" />
      <div className="relative flex flex-col items-center">
        <BrandMark className="h-12 w-12 text-white" />
        <div className="mt-4 font-display text-xl font-semibold tracking-wide">星谱</div>
        <div className="mt-1 text-[11px] tracking-[0.24em] text-white/40">StarAtlas</div>
        <div
          className="mt-9 flex items-center gap-2.5 text-xs text-white/60"
          role="status"
          aria-live="polite"
        >
          <span
            className="h-3.5 w-3.5 animate-spin rounded-full border border-white/25 border-t-star"
            aria-hidden="true"
          />
          正在加载工作区…
        </div>
      </div>
    </div>
  );
}
