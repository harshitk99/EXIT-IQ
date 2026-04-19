'use client';

interface StepProps {
  currentStep: number;
  totalSteps: number;
  labels: string[];
}

const STEP_ICONS = ['📍', '🏢', '⚖️', '💰'];

export default function StepIndicator({ currentStep, totalSteps, labels }: StepProps) {
  return (
    <div className="flex items-center justify-between mb-8">
      {labels.map((label, i) => {
        const step = i + 1;
        const isActive = step === currentStep;
        const isComplete = step < currentStep;

        return (
          <div key={label} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center relative">
              {/* Glow ring behind active */}
              {isActive && (
                <div className="absolute inset-0 w-12 h-12 -m-1 rounded-full bg-indigo-500/20 blur-md animate-pulse-slow" />
              )}

              {/* Circle */}
              <div
                className={`
                  relative w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold
                  transition-all duration-500 ease-out
                  ${isComplete
                    ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500/40'
                    : isActive
                      ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30 border-2 border-indigo-400/30'
                      : 'bg-zinc-900 text-zinc-600 border border-zinc-800'
                  }
                `}
              >
                {isComplete ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span className="text-xs">{STEP_ICONS[i]}</span>
                )}
              </div>

              {/* Label */}
              <span
                className={`
                  mt-2.5 text-[11px] font-semibold uppercase tracking-wider transition-colors duration-300
                  ${isActive ? 'text-indigo-400' : isComplete ? 'text-emerald-400/70' : 'text-zinc-600'}
                `}
              >
                {label}
              </span>
            </div>

            {/* Connector line */}
            {step < totalSteps && (
              <div className="flex-1 mx-4 mt-[-20px]">
                <div className="h-[2px] rounded-full relative overflow-hidden bg-zinc-800/80">
                  <div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-700 ease-out"
                    style={{ width: isComplete ? '100%' : '0%' }}
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
