import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  getProjectProgressStageMeta,
  PROJECT_PROGRESS_STAGES,
} from '../../lib/customerPortalDomain';

export function ProjectProgressTimeline({
  stage,
  progressPct,
  compact = false,
}: {
  stage: string;
  progressPct?: number;
  compact?: boolean;
}) {
  const activeMeta = getProjectProgressStageMeta(stage);
  const pct =
    typeof progressPct === 'number'
      ? Math.max(0, Math.min(100, progressPct))
      : activeMeta.progressPct;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#132A3E]">
          Tahap: <span className="text-[#0D8A6A]">{activeMeta.label}</span>
        </span>
        <span className="font-mono font-semibold tabular-nums text-[#0D8A6A]">
          {pct}%
        </span>
      </div>

      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-[#0D8A6A] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <ol
        aria-label="Timeline progres pekerjaan 7 tahap"
        className={
          compact
            ? 'flex flex-wrap gap-1.5'
            : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2'
        }
      >
        {PROJECT_PROGRESS_STAGES.map((step) => {
          const isDone =
            step.order < activeMeta.order ||
            (stage === 'HANDOVER' && step.order === 7 && pct >= 100);
          const isCurrent = step.order === activeMeta.order && !isDone;

          return (
            <li
              key={step.id}
              className={`rounded-md border px-2.5 py-2 transition-colors ${
                compact ? 'px-2.5 py-1.5' : ''
              } ${
                isDone
                  ? 'border-[#0D8A6A]/40 bg-[#0D8A6A]/10 text-[#0D8A6A]'
                  : isCurrent
                    ? 'border-[#132A3E] bg-[#132A3E] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-500'
              }`}
            >
              <div className="flex items-center gap-1 text-[11px] font-semibold">
                {isDone && <CheckCircle2 className="h-3 w-3 shrink-0" />}
                <span className="font-mono shrink-0">{step.order}.</span>
                <span className={compact ? 'whitespace-nowrap' : 'truncate'}>{step.label}</span>
              </div>
              {!compact && (
                <p
                  className={`text-[10px] leading-snug mt-1 ${
                    isCurrent
                      ? 'text-slate-200'
                      : isDone
                        ? 'text-[#0D8A6A]/80'
                        : 'text-slate-400'
                  }`}
                >
                  {step.description}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
