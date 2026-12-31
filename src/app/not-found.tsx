import Link from "next/link";
import { ArrowLeft, Building2, Compass, Info } from "lucide-react";
import { BrandMark } from "@/shared/components/brand-mark";

const gridColumns = [76, 152, 228, 304, 380, 456, 532, 608, 684];
const gridRows = [70, 140, 210, 280, 350, 420, 490];

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col overflow-hidden bg-canvas">
      <header className="mx-auto flex w-full max-w-[1240px] items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10 lg:py-6">
        <Link
          href="/dashboard"
          prefetch={false}
          className="inline-flex items-center gap-2.5 rounded-md transition-opacity hover:opacity-80"
          aria-label="星谱 StarAtlas，返回工作台"
        >
          <BrandMark className="h-9 w-9" />
          <span className="leading-tight">
            <span className="block text-[15px] font-semibold text-slate-900">星谱 StarAtlas</span>
            <span className="block text-[11px] text-slate-500">供应商主数据平台</span>
          </span>
        </Link>
        <span className="hidden items-center gap-2 text-[11px] font-medium tracking-[0.12em] text-slate-400 sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
          页面状态 · 404
        </span>
      </header>

      <main
        aria-labelledby="not-found-title"
        className="mx-auto grid w-full max-w-[1240px] flex-1 content-start items-center gap-9 px-5 pb-9 pt-3 sm:px-8 sm:pb-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(460px,1.1fr)] lg:content-center lg:gap-14 lg:px-10 lg:py-10 xl:gap-20"
      >
        <section className="max-w-[540px]">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-[11px] font-medium tracking-[0.08em] text-slate-600 shadow-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
            页面未找到
          </span>
          <h1
            id="not-found-title"
            className="mt-6 text-balance text-[2.5rem] font-semibold leading-[1.08] tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-[3.5rem]"
          >
            这颗星不在图上
          </h1>
          <p className="mt-5 max-w-[500px] text-sm leading-7 text-slate-600">
            你访问的页面可能已被移动、删除，或链接地址不完整。可以回到工作台重新开始，或到供应商名录中查找目标档案。
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            <Link href="/dashboard" prefetch={false} className="btn-primary min-h-10 px-4">
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              返回工作台
            </Link>
            <Link href="/suppliers" prefetch={false} className="btn-secondary min-h-10 px-4">
              <Building2 className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              浏览供应商名录
            </Link>
          </div>

          <div className="mt-10 flex max-w-[500px] items-start gap-3 border-t border-slate-200 pt-5">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500">
              <Info className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <p className="text-xs leading-6 text-slate-500">
              <span className="font-medium text-slate-700">链接可能已失效</span>
              <span className="block">
                如果你是从收藏夹或他人分享的地址进入，请确认路径是否完整。
              </span>
            </p>
          </div>
        </section>

        <section
          aria-label="星图检索示意"
          className="on-dark relative isolate aspect-[4/3] min-h-[270px] overflow-hidden rounded-xl border border-[#173A4B] bg-[#0B222E] text-white shadow-card"
        >
          <svg
            viewBox="0 0 760 560"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="not-found-atlas-glow" cx="52%" cy="48%" r="62%">
                <stop offset="0" stopColor="#24566A" stopOpacity="0.58" />
                <stop offset="0.58" stopColor="#123341" stopOpacity="0.24" />
                <stop offset="1" stopColor="#0B222E" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="760" height="560" fill="url(#not-found-atlas-glow)" />
            <g stroke="white" strokeOpacity="0.045">
              {gridColumns.map((position) => (
                <path key={`column-${position}`} d={`M${position} 0V560`} />
              ))}
              {gridRows.map((position) => (
                <path key={`row-${position}`} d={`M0 ${position}H760`} />
              ))}
            </g>
            <g transform="rotate(-14 380 280)" stroke="white" strokeOpacity="0.11">
              <ellipse cx="380" cy="280" rx="118" ry="86" />
              <ellipse cx="380" cy="280" rx="228" ry="166" />
              <ellipse cx="380" cy="280" rx="344" ry="250" />
            </g>
            <g stroke="white" strokeOpacity="0.06">
              <path d="M380 18V542" />
              <path d="M18 280H742" />
              <path d="M152 90 608 470" />
              <path d="M608 90 152 470" />
            </g>
            <g stroke="white" strokeOpacity="0.22" strokeWidth="1.2">
              <path d="M88 398 188 252 314 164 466 116 612 198 676 342 560 456 392 474 248 432 88 398Z" />
              <path d="M188 252 248 432M314 164 392 474M466 116 560 456M612 198 392 474" />
              <path d="M88 398 314 164M676 342 392 474" />
            </g>
            <g fill="white">
              <circle cx="88" cy="398" r="3.5" />
              <circle cx="188" cy="252" r="4.5" />
              <circle cx="314" cy="164" r="3.5" />
              <circle cx="466" cy="116" r="4" />
              <circle cx="612" cy="198" r="3.5" />
              <circle cx="676" cy="342" r="3" />
              <circle cx="560" cy="456" r="4" />
              <circle cx="392" cy="474" r="3" />
              <circle cx="248" cy="432" r="3.5" />
            </g>
            <g fill="#D99A00">
              <circle cx="188" cy="252" r="2.5" />
              <circle cx="612" cy="198" r="2.5" />
              <circle cx="560" cy="456" r="2.5" />
            </g>
            <circle
              className="atlas-missing-pulse"
              cx="380"
              cy="280"
              r="92"
              stroke="#D99A00"
              strokeOpacity="0.42"
              strokeDasharray="4 9"
            />
          </svg>

          <div className="relative z-10 flex h-full flex-col p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-white/5">
                  <Compass className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-[11px] font-semibold tracking-wide">星图检索</span>
                  <span className="mt-0.5 block text-[9px] tracking-[0.13em] text-white/35">
                    Atlas Search
                  </span>
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/5 px-2 py-1 text-[10px] font-medium text-white/65">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D99A00]" aria-hidden="true" />
                未匹配到页面
              </span>
            </div>

            <div className="flex flex-1 items-center justify-center">
              <div className="flex h-[148px] w-[148px] flex-col items-center justify-center rounded-full border border-dashed border-[#D99A00]/70 bg-[#0B222E]/75 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)] sm:h-[188px] sm:w-[188px]">
                <span className="text-[9px] font-medium tracking-[0.18em] text-white/35 sm:text-[10px]">
                  检索结果
                </span>
                <span className="mt-1 text-[3.4rem] font-semibold leading-none tracking-[-0.055em] text-white sm:text-[4.4rem]">
                  404
                </span>
                <span className="mt-2 text-[10px] font-medium tracking-[0.16em] text-white/55 sm:text-[11px]">
                  未收录此星
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[9px] tracking-[0.12em] text-white/35 sm:text-[10px]">
              <span>检索范围 · 全部页面</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-[#D99A00]" aria-hidden="true" />
                0 条匹配
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
