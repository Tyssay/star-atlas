import { Activity, Database, ShieldCheck, Star } from "lucide-react";

const capabilities = [
  {
    icon: Database,
    title: "主数据统一归档",
    description: "供应商、联系人与地址形成唯一档案"
  },
  {
    icon: Star,
    title: "五星评级全程留痕",
    description: "每次评级保留依据，不覆盖历史记录"
  },
  {
    icon: Activity,
    title: "资质风险提前识别",
    description: "到期期限与风险状态集中呈现"
  }
];

export function LoginAtlasPanel() {
  return (
    <section
      aria-labelledby="login-atlas-title"
      className="on-dark relative hidden h-dvh min-h-[620px] overflow-hidden bg-[#0B222E] text-white lg:block"
    >
      <svg
        viewBox="0 0 1200 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="atlas-glow" cx="72%" cy="42%" r="65%">
            <stop offset="0" stopColor="#24566A" stopOpacity="0.52" />
            <stop offset="0.56" stopColor="#123341" stopOpacity="0.24" />
            <stop offset="1" stopColor="#0B222E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="900" fill="url(#atlas-glow)" />
        <g stroke="white" strokeOpacity="0.045">
          {[100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100].map((position) => (
            <path key={`v-${position}`} d={`M${position} 0V900`} />
          ))}
          {[100, 200, 300, 400, 500, 600, 700, 800].map((position) => (
            <path key={`h-${position}`} d={`M0 ${position}H1200`} />
          ))}
        </g>
        <g transform="rotate(-17 790 400)" stroke="white" strokeOpacity="0.11">
          <ellipse cx="790" cy="400" rx="175" ry="128" />
          <ellipse cx="790" cy="400" rx="320" ry="232" />
          <ellipse cx="790" cy="400" rx="475" ry="345" />
        </g>
        <g stroke="white" strokeOpacity="0.07">
          <path d="M790 40V760" />
          <path d="M380 400H1200" />
          <path d="M522 124 1058 676" />
          <path d="M1058 124 522 676" />
        </g>
        <g stroke="white" strokeOpacity="0.24" strokeWidth="1.2">
          <path d="M790 400 420 210 620 290 1080 170" />
          <path d="M420 210 270 530 560 690 1000 670 790 400" />
          <path d="M560 690 1000 670 1080 170" />
          <path d="M270 530 110 760" />
          <path d="M1000 670 1200 540" />
          <path d="M620 290 910 72" />
          <path d="M790 400 1190 250" />
        </g>
        <g fill="#D99A00">
          <circle cx="790" cy="400" r="7" />
          <circle cx="270" cy="530" r="5" />
          <circle cx="1000" cy="670" r="4.5" />
        </g>
        <g fill="white">
          <circle cx="420" cy="210" r="4.5" />
          <circle cx="620" cy="290" r="3.5" />
          <circle cx="1080" cy="170" r="4" />
          <circle cx="560" cy="690" r="4" />
          <circle cx="110" cy="760" r="3" />
          <circle cx="1200" cy="540" r="3" />
          <circle cx="910" cy="72" r="3" />
          <circle cx="1190" cy="250" r="3" />
        </g>
        <g stroke="#D99A00" strokeOpacity="0.55">
          <circle cx="790" cy="400" r="24" />
          <circle cx="790" cy="400" r="46" strokeDasharray="3 7" />
        </g>
      </svg>

      <div className="relative flex h-full min-h-0 flex-col px-10 py-9 xl:px-14 xl:py-11 2xl:px-16 2xl:py-14">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-white/5">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <div className="text-xs font-semibold tracking-wide">供应关系图谱</div>
              <div className="mt-0.5 text-[10px] tracking-[0.12em] text-white/40">
                Atlas Relation Map
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/5 px-2 py-1 text-[10px] font-medium text-white/65">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            内部可信网络
          </span>
        </div>

        <div className="my-auto max-w-[570px] py-16 pr-4">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-white/30" aria-hidden="true" />
            <span className="text-[11px] font-medium tracking-[0.12em] text-white/50">
              供应商数据网络
            </span>
          </div>
          <h2
            id="login-atlas-title"
            className="mt-5 text-balance text-[2.5rem] font-semibold leading-[1.16] tracking-[-0.045em] xl:text-[3rem] 2xl:text-[3.35rem]"
          >
            一张持续更新的
            <br />
            供应关系图谱
          </h2>
          <p className="mt-5 max-w-[470px] text-sm leading-7 text-white/55">
            从供应商档案、五星评级到资质期限，让关键事实在同一条脉络中保持清晰、可查、可追溯。
          </p>
        </div>

        <div className="grid grid-cols-3 border-t border-white/10">
          {capabilities.map((capability) => {
            const Icon = capability.icon;
            return (
              <div
                key={capability.title}
                className="border-l border-white/10 px-5 py-5 first:border-l-0 first:pl-0 last:pr-0"
              >
                <Icon className="h-4 w-4 text-amber-300" strokeWidth={1.7} aria-hidden="true" />
                <div className="mt-3 text-xs font-semibold text-white/90">{capability.title}</div>
                <p className="mt-1 text-[11px] leading-5 text-white/45">{capability.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
