"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { formatDateTimeSeconds } from "@/shared/lib/format";

export function BeijingClock({ initialTime }: { initialTime: string }) {
  const [currentTime, setCurrentTime] = useState(initialTime);

  useEffect(() => {
    const sync = () => setCurrentTime(new Date().toISOString());
    sync();
    const timer = window.setInterval(sync, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center gap-2 self-end">
      <Clock
        className="h-4 w-4 shrink-0 text-slate-400"
        strokeWidth={1.8}
        aria-hidden="true"
      />
      <span className="text-xs font-medium text-slate-400">北京时间</span>
      <span className="text-[15px] font-semibold tabular-nums text-slate-800">
        {formatDateTimeSeconds(currentTime)}
      </span>
    </div>
  );
}
