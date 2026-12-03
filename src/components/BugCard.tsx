import { CheckCircle2, RotateCw } from 'lucide-react';
import type { InsectInfo } from '../data/insects';
import { InsectIllustration } from './InsectIllustration';

export type BugCardStatus = 'idle' | 'correct' | 'wrong';

interface BugCardProps {
  insect: InsectInfo;
  status: BugCardStatus;
  disabled: boolean;
  onSelect: (insect: InsectInfo) => void;
}

export function BugCard({
  insect,
  status,
  disabled,
  onSelect,
}: BugCardProps) {
  const isCorrect = status === 'correct';
  const isWrong = status === 'wrong';

  let stateClasses = `${insect.theme.cardBg} ${insect.theme.cardBorder} ${insect.theme.cardShadow} hover:-translate-y-1 active:translate-y-1 cursor-pointer`;
  if (isCorrect) {
    stateClasses =
      'animate-pop-celebrate bg-emerald-50 border-emerald-500 shadow-[0_6px_0_0_#10B981] ring-4 ring-emerald-200';
  } else if (isWrong) {
    stateClasses =
      'animate-gentle-wiggle bg-rose-50/70 border-rose-300 shadow-none opacity-60 cursor-not-allowed';
  } else if (disabled) {
    stateClasses = `${insect.theme.cardBg} ${insect.theme.cardBorder} opacity-65 cursor-default`;
  }

  return (
    <button
      type="button"
      disabled={disabled || isWrong}
      onClick={() => onSelect(insect)}
      aria-label={`Choose ${insect.name}`}
      className={`group relative flex flex-col items-center rounded-3xl border-2 p-4 text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 sm:p-5 ${stateClasses}`}
    >
      <div className="relative aspect-square w-full max-w-[210px] overflow-hidden rounded-2xl border border-black/5 bg-[#FAF8F2]">
        <InsectIllustration
          insect={insect}
          className="transition-transform duration-200 group-hover:scale-[1.03]"
        />
      </div>

      <span
        className={`mt-3.5 font-display text-2xl font-bold tracking-tight sm:text-[26px] ${
          isCorrect
            ? 'text-emerald-900'
            : isWrong
              ? 'text-rose-900'
              : insect.theme.titleColor
        }`}
      >
        {insect.name}
      </span>

      <div className="mt-1.5 flex min-h-[28px] items-center justify-center">
        {isCorrect && (
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Correct! {insect.soundWord}</span>
          </span>
        )}
        {isWrong && (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700">
            <RotateCw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Try another bug</span>
          </span>
        )}
        {status === 'idle' && (
          <span className="text-sm font-semibold text-slate-500 group-hover:text-slate-800">
            Tap to match
          </span>
        )}
      </div>
    </button>
  );
}
